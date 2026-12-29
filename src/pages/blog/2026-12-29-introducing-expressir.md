---
layout: ../../layouts/BlogPost.astro
title: "Introducing Expressir: one EXPRESS engine, every language"
description: "Expressir is the open compiler infrastructure for ISO 10303 information models: EXPRESS (ISO 10303-11) schemas and ISO 10303-21 populations, parsed, formatted and checked by one Rust core shipped to Ruby, Python, TypeScript, C, Rust and Java."
authors:
  - Ribose
date: 2026-12-29
---

Every product model in the STEP world is written in EXPRESS. ISO 10303-11 —
the EXPRESS information modelling language — defines the schemas behind
AP203, AP214, AP242 and the rest of the ISO 10303 family, and the data files
that industry exchanges are written in the matching ISO 10303-21 exchange
structure. Anyone who builds tooling around STEP — a schema browser, a
formatter, a linter, a validator, a mapping engine, a documentation
generator — sooner or later needs to read EXPRESS and Part 21 exactly the
way the standard defines them, and needs to write them back without losing a
single remark.

That is a surprisingly large job to do well, and until now it has been done
several times, separately, in different languages, with behaviour that
drifted between them. **Expressir** is our answer: one implementation of the
EXPRESS and ISO 10303-21 model, written once in Rust, and shipped as a
library in every language that needs it.

This post introduces Expressir — what it is, how the one-core architecture
works, what ships today, and how to get started.

## The problem: EXPRESS needs more than a parser

EXPRESS is not a small grammar. A real ISO 10303 schema contains entity
declarations with complex inheritance rules, explicit and derived attributes,
WHERE rules, functions, procedures, local variables, enumeration and select
types, `USE FROM` and `REFERENCE FROM` interfaces, plus the ISO 10303-11
edition-2 dialect extensions. ISO 10303-21 adds its own structure: a
header, anchors, references, and typed entity records.

And an EXPRESS tool has to do more than accept or reject a file. It has to
**preserve remarks** — the `--` and `(* *)` comments in a schema are part of
how a standard is written and they have to come back out in the same place
after formatting. It has to extract a **complete model** — not a parse tree
that hides declarations behind anonymous nodes, but an addressable model of
schemas, entities, types, functions, and the expressions and statements
inside them. It has to **check** the schemas, **format** them, and read the
**Part 21 populations** that reference them.

Because that work is hard, the ecosystem has collected several EXPRESS
parsers over the years. Each was written for its own language and its own
purpose, and each behaves a little differently on the edge cases — how a
remark attaches before `END_SCHEMA`, how a `SELECT` list is serialised, what
happens to a nested `FUNCTION`. When two tools disagree about the same
schema, the standard does not have an answer for you.

## What Expressir is

Expressir is the open compiler-infrastructure layer for ISO 10303
information models: a faithful, programmable model of EXPRESS
(ISO 10303-11) and ISO 10303-21, implemented once as a Rust core and
published for every language under the [expressir](https://github.com/expressir)
organization.

The design rule is simple: **one core, every language**. The engine lives in
[expressir-rs](https://github.com/expressir/expressir-rs). Every other
runtime rides it over a wire contract — nobody reimplements EXPRESS. The
Ruby gem, the Python package, the TypeScript/wasm runtime, the C ABI and
the Rust crate all expose the same six operations and produce the same
model-hash JSON, so a schema parsed in Ruby and a schema parsed in Python
are the same data.

## How it works: the six operations

Expressir's contract is small. Every runtime offers the same six
operations, over the same JSON:

| Operation | In | Out |
| --- | --- | --- |
| parse schema | EXPRESS text | model-hash wire JSON |
| attach remarks | wire + source | wire with the remark store filled |
| format | wire | EXPRESS text |
| check | wire (+ optional dialect) | findings JSON array |
| parse population | ISO 10303-21 text | structural inventory JSON |
| validate population | entity inventory + population | verdict JSON |

The **model-hash wire** is the central idea. It is a sparse JSON encoding of
the complete EXPRESS model — the same shape that Expressir's original Ruby
model produces through `Expressir::Model::ExpFile#to_hash`. Parsing a schema
in Rust and parsing it in Ruby produce the same wire, so Ruby can hydrate an
`ExpFile` from the Rust output and get a byte-identical model to its own
parse path. The wire is also what the other runtimes exchange: attach
remarks, format, and check all consume it and return it, which means the
operations compose across languages without any shared process.

The **wire contracts** carry that model between tiers:

- the **C ABI**, the `expr_*` family — JSON in, JSON out, `NULL` on failure
  with a thread-local `expr_last_error()`, and `expr_string_free` for every
  returned string. This is the stable interface the Python runtime and any
  other native consumer links against.
- **wasm** — the same six operations behind wasm-bindgen, vendored into
  [expressir-ts](https://github.com/expressir/expressir-ts) with its build
  pin recorded in `BUILT_FROM`, for browsers and Node.
- **PARG artifacts** — grammars ship as checksummed `parsanol-tree/v2`
  envelopes. An artifact that declares the shape parses identically forever;
  a checksum mismatch fails loudly instead of falling back.

Underneath, the engine runs on [parsanol](https://github.com/parsanol), the
same packrat parsing engine used across the LutaML family. The engine does
the work in Rust; the Ruby tier keeps its own parser lanes for the cases
where no native extension is available.

## A model you can hold onto

Two details make the wire more than an encoding trick. The wire is
**sparse**: absent attributes stay absent, which keeps large schemas cheap to
exchange and turns "is this schema the same as yesterday's?" into a
comparison of two JSON documents. And hydration is a first-class operation
in the runtimes, not a decoder ring — Ruby hydrates the exact model the
Rust core emits through `ExpFile.from_hash`, and the Python and TypeScript
runtimes parse typed models straight from the same wire.

That matters when the lifecycle of a schema tool spans languages. A schema
can be parsed once — at build time, in Rust — and then inspected by a Ruby
documentation generator, a Python mapping checker and a TypeScript page in
a browser, with the certainty that all three see the same entities,
attributes, types and expressions. Expressir does not ask you to pick one
language for the whole pipeline; it lets each step use the language that
suits it.

## Who Expressir is for

Expressir is infrastructure, so its users are mostly other tools — but they
tend to share the same handful of problems, and it is worth naming them.

- **Schema maintainers.** If you keep a large EXPRESS schema — an AP, a
  resource schema, a project vocabulary — `expressir format` rewrites it
  with consistent indentation and spacing without losing a single remark,
  and `expressir validate load` tells you whether it still parses cleanly.
  `expressir flatten` and `expressir expand` produce the longform and
  interface-closure artefacts that standards processes expect.
- **Tool builders.** A schema browser, a mapper, a documentation generator
  or a code generator all start from the same step: read the schema into an
  addressable model. Expressir gives that model the same shape in every
  language, so the tool can be written once and embedded where it is
  needed. `expressir mapping_validate` checks `<<express:...>>` links in a
  mapping file against its ARM/MIM closure, and `expressir xsd` writes an
  XML Schema rendering of a schema.
- **Validation pipelines.** A data-exchange pipeline has to answer the
  practical question — does this `.p21` file conform to the schema it claims
  to implement? The population inventory and validation operations do that
  over the same wire JSON, from any tier, including in the browser through
  the wasm build.
- **Documentation and coverage.** `expressir coverage` lists the entities of
  a schema and reports how much of each one is documented, which is the
  first measurement any standards editor asks for.

And because the same engine is a Ruby gem, a Python package, an npm package,
a Rust crate, a C library and a wasm module, you pick the tier your
environment already speaks rather than porting the tool.

## The grammar is a contract, not code in each language

A recurring failure mode in multi-language parsers is grammar drift: each
implementation transcribes the grammar by hand and slowly diverges. Expressir
removes the transcription entirely with
[expressir-grammar](https://github.com/expressir/expressir-grammar): the
EXPRESS (ISO 10303-11) grammar as a parsanol grammar — `grammars/express.parg`
— a baked, checksummed artifact, and a frozen conformance corpus.

The contract is that **the baked artifact is the only parsing input**:
consumers never re-transcribe the grammar. The corpus pins the artifact's
trees to the behaviour of the original Expressir grammar, case by case. The
baseline result is that the artifact's trees are JSON-identical to
Expressir's DSL grammar on all parseable syntax fixtures — 15 of 15, with
two facade-preprocessed fixtures excluded from the corpus rather than frozen
as rejects. A change that breaks the contract fails the check before it
lands.

The same approach carries into the ISO 10303-21 side. The exchange
structure — header, anchor, reference, and data sections — is parsed by a
compiled PARG grammar, `iso-10303-21.parg` in expressir-rs, whose trees are
pinned to the Ruby grammar byte-for-byte on the ISO 10303-21 annex corpus
(annexes E, H, I, J; 6 of 6). The embedded accept/reject tests run at
artifact compile time, so a grammar that cannot parse its own contract never
seals.

## Remarks, checks, and the parts of a schema that matter

Three parts of the engine deserve a closer look, because they are where
most EXPRESS tools quietly give up.

**Remark preservation.** Expressir keeps every remark in its original
position through parse and format: preamble remarks after `SCHEMA`, remarks
before `LOCAL` or a nested declaration, remarks on `USE FROM` and
`REFERENCE FROM` clauses, inline tail remarks on attributes and enum items,
remarks inside `SELECT` lists, remarks between `CASE` actions, and remarks
on or before an `END_*` keyword. The formatter writes them back where they
stood — the difference between a tool that can rewrite a standard's schema
and one that flattens it.

**Checks and dialects.** The engine ships static checks with eengine note
ids, edition-2 dialect awareness, and a conformance corpus. The checks are
computed over the model, not the text, so they work identically from every
language tier.

**Part 21 populations.** Given an ISO 10303-21 file, Expressir parses the
exchange structures into a structural inventory — file schemas, records,
anchors, references — and validates an entity inventory against a population
to a verdict. That makes it practical to ask, from Ruby or Python or a
browser, whether a `.p21` file actually conforms to the schema it claims.

```
inventory = expressir.parse_population(open("model.p21").read())
# {"file_schemas": [...], "records": [{"id": 1, "keyword": "E", ...}],
#  "anchors": [["POINT_1", "#1"]], "references": [...]}

verdict = expressir.validate_population(["E", "POINT"], source)
# {"valid": true, "errors": []}
```

## The ecosystem

Expressir is published as a set of focused repositories under
[github.com/expressir](https://github.com/expressir):

| Repository | What it is |
| --- | --- |
| [expressir-rs](https://github.com/expressir/expressir-rs) | the Rust core: parser, model extraction, wire JSON, the C ABI |
| [expressir](https://github.com/expressir/expressir) | the Ruby gem: the full EXPRESS toolkit and CLI |
| [expressir-py](https://github.com/expressir/expressir-py) | Python: ctypes over the C ABI, with a PyO3 wheel |
| [expressir-ts](https://github.com/expressir/expressir-ts) | TypeScript/wasm: `@expressir/expressir` for browsers and Node |
| [expressir-java](https://github.com/expressir/expressir-java) | the Java parser, generated from the grammar |
| [expressir-grammar](https://github.com/expressir/expressir-grammar) | the language-independent grammar contract |
| [expressir.github.io](https://github.com/expressir/expressir.github.io) | the website you are reading |

The Ruby gem is the most complete surface today. It carries the CLI
(`expressir format`, `clean`, `expand`, `flatten`, `fix`, `validate load`,
`validate ascii`, `validate check`, `coverage`, `benchmark`) and it selects
its parsing lane automatically: the native Rust core by default, the
precompiled Ruby artifact as a fallback, and the parsanol DSL grammar when
you ask for it.

The Python and TypeScript runtimes are the newer tiers. Both expose parse,
attach-remarks, format, check, parse-population and validate-population over
the same wire, and both run the same conformance suite. The TypeScript
runtime is the expressir-rs core compiled to wasm, pinned in the repository
and shipped as an npm package. The Python runtime is the C ABI via ctypes,
with a PyO3 wheel built over the same entry points.

## What exists today

Expressir 0.1 is out, across every tier, with the pieces matched:

- **expressir 2.5.39** — the Ruby gem, with 12 prebuilt platform gems
  covering Ruby 3.2 through 4.1 on Linux, macOS and Windows, so
  `gem install expressir` never needs a Rust toolchain.
- **expressir-rs** — the Rust core crate, the engine behind every runtime,
  pinned at v0.1.87.
- **expressir-py** — Python wheels over the stable C ABI.
- **expressir-ts** — the `@expressir/expressir` npm package, the engine
  compiled to wasm.
- **expressir-java** — the generated Java parser.
- **expressir-grammar** — the grammar contract, artifact and corpus.
- **PS 0001 documentation** — the guide and reference at
  [expressir.org/guide](https://www.expressir.org/guide/), and a
  [playground](https://www.expressir.org/playground/) that runs the wasm
  engine in your browser so you can paste a schema and see the model.

The engine's capabilities today: EXPRESS parsing on the parsanol grammar,
model extraction to wire JSON, remark attachment and preservation,
formatting, static checks with edition-2 dialect awareness, Part 21 parsing
and validation, batch parsing of a corpus, and a parsed-model cache.

## Getting started

The same engine is packaged for every tier:

```sh
gem install expressir            # Ruby
pip install expressir            # Python
npm install @expressir/expressir # TypeScript / wasm
cargo add expressir              # Rust
```

A first parse, in Ruby:

```ruby
require "expressir"

tree = Expressir::Express::Parser.from_file("schema.exp")
puts Expressir::Express::Formatter.format(tree)
```

In Python:

```python
import expressir

wire = expressir.parse_schema(open("schema.exp").read())
print(expressir.format(expressir.attach_remarks(wire, source)))
```

In TypeScript:

```ts
import { wireSchema, attachRemarks, format } from "@expressir/expressir";

const wire = wireSchema(source);
console.log(format(attachRemarks(wire, source)));
```

In Rust:

```rust
let tree = expressir_rs::ParsedTree::parse(&source)?;
let wire = tree.to_model_json("schema.exp")?;
```

In C, the entry points are the `expr_*` family:

```c
char *wire = expr_parse_schema(source);
if (!wire) { fprintf(stderr, "%s\n", expr_last_error()); }
expr_string_free(wire);
```

The Ruby CLI does the day-to-day work:

```sh
expressir format schema.exp
expressir validate load schema.exp
expressir coverage schema.exp
```

Full guides — installing from every tier, the six operations, the wire
contracts, and the Part 21 parity gate — are at
[expressir.org/guide](https://www.expressir.org/guide/).

## Status and limits

We would rather be plain about where Expressir is than pretend it is
finished.

- The Ruby gem, the Rust core, the Python runtime and the TypeScript/wasm
  runtime are released, versioned in lockstep, and built from the same
  engine.
- The Java parser is generated from the grammar contract; it tracks the
  grammar rather than the full model API.
- The incremental parsing session — an edit-driven re-parse whose wire
  output is identical to a full parse — is in development in expressir-rs
  (`expressir-rs#254`) and is not part of this release.
- Expressir has moved into its own GitHub organization at
  [github.com/expressir](https://github.com/expressir); the repositories,
  the issue trackers and the releases live there.

## Links

- Website and guides: [www.expressir.org](https://www.expressir.org)
- Getting started: [expressir.org/guide/getting-started](https://www.expressir.org/guide/getting-started/)
- Architecture: [expressir.org/guide/architecture](https://www.expressir.org/guide/architecture/)
- Part 21 populations: [expressir.org/guide/part21](https://www.expressir.org/guide/part21/)
- Playground: [expressir.org/playground](https://www.expressir.org/playground/)
- Source: [github.com/expressir](https://github.com/expressir)
- Roadmap tracker: [expressir#968](https://github.com/expressir/expressir/issues/968)

Expressir is an open source project of Ribose. If you work with EXPRESS or
ISO 10303-21 — write a parser, format a schema, validate a population — we
would like to hear what you need from the engine. Issues and pull requests
are welcome on each repository.
