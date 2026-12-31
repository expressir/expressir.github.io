---
layout: ../../layouts/BlogPost.astro
title: "Expressir in 2027: the semantic layer and the programme for the year"
description: "The Expressir team wishes the community a happy New Year. The year 2026 shipped one Rust EXPRESS engine across Ruby, Rust, Python, TypeScript/wasm and C, with compiled grammars, clause-cited checks and evaluation, SARIF output, validation receipts and a 21-tool MCP server; this post records what shipped and the 2027 programme."
authors:
  - Ribose
date: 2026-12-31
---

As 2026 closes and 2027 begins, the Expressir team thanks everyone who used the engine and its runtimes, ran the releases in their own pipelines, reported issues and contributed changes during the year, and wishes the community a happy New Year. The year moved Expressir into its own GitHub organization and website and turned it into one Rust core published for Ruby, Rust, Python, TypeScript/wasm and C: the same model, the same clause-cited findings and the same results on every runtime. At the start of 2027 the engine reads EXPRESS ([ISO 10303-11](https://www.iso.org/standard/38047.html)) in its 1994 and 2004 dialects and [ISO 10303-21](https://www.iso.org/standard/63141.html) populations, checks schemas with clause-cited note ids, evaluates clauses 12–16, exports every normative interchange format, and answers CI, browser and agent clients through one set of operations.

## Why the semantic layer matters in 2027

Two shifts set the context for the year. The first is in how software talks to CAD: agent-to-CAD integration is converging on the [Model Context Protocol](https://modelcontextprotocol.io/) (MCP), vendors are shipping MCP servers, and the ecosystem already has many CAD MCP servers — but none of them offer standards-grade EXPRESS and STEP schema semantics. Research on agentic engineering is calling for schema-grounded agents with a deterministic validation layer underneath LLM workflows. The second is regulatory. The EU Ecodesign for Sustainable Products Regulation ([ESPR](https://eur-lex.europa.eu/eli/reg/2024/1781/oj)) puts product data at the centre of the digital product passport, with the battery passport mandatory from [18 February 2027](https://eur-lex.europa.eu/eli/reg/2023/1542/oj) under the Batteries Regulation. ISO/TC 184/SC 4 — the committee behind STEP — has a liaison with ISO/IEC JTC 5 on the digital product passport, and the product data itself still lives in ISO 10303 models.

Both shifts need the same thing: an authoritative, deterministic reading of the EXPRESS schemas and the STEP exchange structures that encode product data. Expressir's answer is that this layer must be open, independent, multi-language and clause-cited.

An LLM can write plausible EXPRESS, but plausibility is not conformance. A schema edit can break a WHERE rule, a subtype constraint or an interface contract; a `.p21` file can carry a record that looks right and violates clause 12 slot mapping or a SELECT membership rule. Counting on the model to notice is not a validation strategy. The engine underneath has to read the standard rather than an approximation, carry the clause on every check, evaluate expressions and WHERE rules, validate populations deterministically, speak every normative format, and return the same answer on every runtime.

## The year 2026 has shipped one EXPRESS engine for every runtime

The central change of 2026 is that the same Rust engine now serves every supported runtime. The engine lives in [expressir-rs](https://github.com/expressir/expressir-rs) v2.5.36 and publishes the six operations over the model-hash wire JSON: parse schema, attach remarks, format, check, parse population and validate population. Every other tier rides that wire contract — nobody reimplements EXPRESS.

The published surfaces at the end of 2026 are:

- **Ruby gem** — [expressir](https://github.com/expressir/expressir) 2.5.50, with 12 prebuilt platform gems covering Ruby 3.2 through 4.1 on Linux, macOS and Windows, so `gem install expressir` needs no Rust toolchain. The gem carries the CLI, the formatter, remark preservation, the checker and evaluator, Part 21 and Part 28, the LSP server (`expressir-lsp`, LSP 3.17), interop exports, SARIF output, validation receipts and the MCP server.
- **Python** — [expressir-py](https://github.com/expressir/expressir-py) 2.5.26: ctypes over the stable C ABI, with a PyO3 wheel built over the same entry points and prebuilt wheels, exposing 40 functions plus the Session, Set and BatchStream surfaces.
- **TypeScript / wasm** — [expressir-ts](https://github.com/expressir/expressir-ts) 2.5.24: the expressir-rs core compiled to wasm-bindgen and shipped as `@expressir/expressir` for Node and browsers, with 38 exports plus the Session surface and the build pin recorded in `BUILT_FROM`.
- **Rust crate** — [expressir](https://crates.io/crates/expressir) on crates.io, with the incremental `IncrementalSession` for edit-driven reparses.
- **C ABI** — the `expr_*` family, 59 functions: JSON in and JSON out, `NULL` on failure with a thread-local `expr_last_error()`, and `expr_string_free` for every returned string.
- **Java parser** — [expressir-java](https://github.com/expressir/expressir-java), generated from the grammar contract; it tracks the grammar rather than the full model API.
- **Grammar contract** — [expressir-grammar](https://github.com/expressir/expressir-grammar): the EXPRESS grammar as a parsanol grammar, a baked checksummed `parsanol-tree/v2` artifact and a frozen conformance corpus.

The project also moved into its own organization in December: the repositories, issue trackers and releases live under [github.com/expressir](https://github.com/expressir), [expressir.org](https://www.expressir.org) is the home for the guides, the playground and this blog, and the [launch post](/blog/2026-12-29-introducing-expressir/) records the six operations and the wire contracts.

## The grammars and the model are pinned, not re-transcribed

A recurring failure mode in multi-language parsers is grammar drift: each implementation transcribes the grammar by hand and slowly diverges. Expressir removes the transcription. The EXPRESS artifact in expressir-grammar is the only parsing input; its trees are JSON-identical to Expressir's original DSL grammar on all parseable syntax fixtures — 15 of 15, with two facade-preprocessed fixtures excluded from the corpus rather than frozen as rejects. On the ISO 10303-21 side, the compiled PARG grammar `iso-10303-21.parg` in expressir-rs produces trees byte-identical to the Ruby grammar on the ISO 10303-21 annex corpus (annexes E, H, I, J; 6 of 6). The embedded accept/reject tests run at artifact compile time, so a grammar that cannot parse its own contract never seals.

The model-hash wire is the second pin. It is a sparse JSON encoding of the complete EXPRESS model: absent attributes stay absent, and parsing the same schema in Ruby and in Rust produces the same wire, so Ruby can hydrate an `ExpFile` from the Rust output through `ExpFile.from_hash` and get a byte-identical model to its own parse path. The wire is what attach-remarks, format and check consume and return across languages.

The no-native lane is a supported configuration rather than a best-effort fallback. The test suite runs on both lanes in CI, the contract matrix pins wire shapes with checksums, and a daily date-seeded differential fuzz compares the lanes byte-for-byte. The [architecture port train post](/blog/2026-11-11-architecture-port-train/) records the Part 21 artifact, the C ABI and the two new runtime repositories.

## The engine checks, evaluates and validates by clause

The engine's contract is not only to parse. It implements EXPRESS (ISO 10303-11) clauses 12–16 and ISO 10303-21 populations:

- **Clause-cited static checks.** Every note carries a stable id, severity, schema and the ISO 10303-11 clause it enforces; the eeng check-p11 note subset is preserved, and dialect awareness covers the 1994 and 2004 editions (2004-only constructs are errors under 1994; the deprecated inline subtype-constraint syntax is a warning under 2004; mixed schemas are flagged).
- **Expressions and evaluation.** Clause 12 expressions, clause 13 statements, functions and procedures, the built-in constants of clause 14, the built-in functions of clause 15 (ABS through VALUE_UNIQUE, FORMAT, ROLESOF/USEDIN, TYPEOF, HIBOUND/LOBOUND/HIINDEX/LOINDEX/SIZEOF, VALUE_IN, VALUE_UNIQUE), the procedures INSERT and REMOVE of clause 16, and entity WHERE rules evaluated over Part 21 populations.
- **Population validation.** Structural validation runs in clause 12 order and reports arity, unknown-entity, unknown-reference, enum-value and derived-slot notes; typing covers complex instances, ONEOF and SELECT membership (8.4.2); population-scale checking covers UNIQUE (9.2.2.1) across subtypes and global rules (9.4), with byte-stable JSON receipts.
- **Every normative format.** [ISO 10303-28](https://www.iso.org/standard/40646.html) XML with the default and configured bindings (clauses 8 and 10), XSD derivation, SHTOLO Annex G longform, MIM mappings, plus JSON Schema 2020-12, OWL 2 Turtle, UML/XMI 2.5.1 and EXPRESS-G SVG. One model feeds every representation; the export decisions and limits are documented in the guides.

The receipts are measured, not asserted. As of 2026-12-31:

- the 136-file SRL parse/normalize/extract pipeline runs in **~3.6 s CPU**;
- an incremental edit plus wire output takes **0.26 s**;
- remark attachment fell from 541 ms to **9.7 ms** (**55.8×**), with arena memory **3.7× smaller**;
- Ruby warm hydration fell from 1.53 s to **0.73 s**;
- LSP edit latency fell from 0.48 s to **0.34 s** on the 600-entity fixture.

Every behaviour claim is pinned by a corpus, a differential or a registered divergence: the Part 21 annex corpus (annexes E, H, I, J, 6/6 byte-identical across lanes), an Annex G rule audit with a live worked example for every rule, the Annex B built-in matrix, a 261-fixture expression typing slice with zero notes, dialect fixtures for the 1994/2004 change list, and the registered divergences D-01 through D-06.

## The CI, receipt and agent surfaces shipped at the turn of the year

Four surfaces that were listed as roadmap work at the start of December shipped on 2026-12-31 in expressir 2.5.50 and expressir-rs v2.5.36:

- **A stdio MCP server.** `expressir mcp` exposes 21 deterministic, schema-grounded tools over newline-delimited JSON-RPC 2.0 on stdio: the parser, the clause-cited checker, the formatter, the population validator and typer, the evaluator, the interop and Part 28 writers, the comparer and patcher, the remark scanner, the incremental session and the LSP document engines. It echoes protocol versions 2025-03-26 and 2024-11-05, writes only protocol messages to stdout, opens no network connection and writes no files.
- **SARIF 2.1.0 and the composite GitHub Action.** `expressir validate check --format sarif` emits deterministic SARIF with stable rule ids, clause citations and 1-based line/column regions; the repository-root `action.yml` installs the gem, runs the check, writes the report, appends a job summary and emits workflow annotations.
- **Clause-cited validation receipts.** `expressir receipt` writes canonical JSON recording the tool and grammar digests, each finding's clause, and the SHA-256 digest and byte count of every input file. `--no-timestamp` makes identical inputs produce byte-identical receipts, `--sign` adds an Ed25519 signature, and `expressir verify-receipt` re-checks the digest, file hashes and findings offline.
- **Distribution artifacts.** expressir-rs v2.5.36 ships `include/expressir.h` (59 `expr_*` functions), a Dockerfile and a Homebrew formula template.

The [browser validator](/validate/) runs the same wasm engine and generates deterministic canonical JSON receipts with SHA-256 content digests, or loads a receipt and re-verifies it against the current inputs; nothing is uploaded and signing stays in the CLI. The [playground](/playground/) runs the engine in the browser for parse, format, check and export (JSON Schema and OWL), remark scanning and population inspection.

## The 2027 programme

The programme for 2027 is the remainder of the roadmap, tracked in [expressir/expressir#968](https://github.com/expressir/expressir/issues/968) and the [standards watch list](/standards/). A work item is complete when its operation, its documentation and its conformance or CI gate are published together.

- **Hosted and CI validation.** A managed endpoint for the same deterministic checks and receipts, for repositories that cannot install a runtime. It is not shipped: today the local CLI, SARIF output, the GitHub Action, signed receipts and the client-side browser validator cover CI offline.
- **DPP and ESPR profile.** A packaged validation and export profile for digital product passport payloads. The battery passport becomes mandatory on 18 February 2027 under the Batteries Regulation, and ESPR puts product data at the centre of the digital product passport. It is not shipped: schema-backed validation and portable exports — JSON Schema, OWL, Part 28 XML — exist today.
- **Standards conformance, continuously.** AP242 Edition 4 was published in 2025 ([ISO 10303-242:2025](https://www.iso.org/standard/84300.html)) and Edition 5 is in development; IFC 4.4 is the nearer-term buildingSMART release and IFC 5 moves toward modular schemas; IDS 1.0 is the official [Information Delivery Specification](https://www.buildingsmart.org/standards/bsi-standards/information-delivery-specification-ids/) with 1.1 and 2.0 on the buildingSMART roadmap. The engine tracks the published schema sets as they land, and the conformance corpus, scoreboard and divergence register pin each claim. An IDS checker is not packaged today; Expressir supplies the schema semantics for [IFC's EXPRESS schemas](https://www.buildingsmart.org/standards/bsi-standards/industry-foundation-classes/), and geometry checking and model coordination belong to dedicated tools.

## Boundaries

The project states what it is not and what remains open in the same place as the accomplishments.

- **Expressir is not a geometry kernel.** It is the semantic layer for the schemas and exchange structures that carry geometry, and it complements OCCT, ODA, CADIQ and buildingSMART validators rather than replacing them.
- **The standard wins.** Where legacy reference tools such as [eengine](https://github.com/expresslang/eengine-releases) or [STEPcode](https://github.com/stepcode/stepcode) and the standard disagree, Expressir follows the standard and registers the divergence.
- **Registered residuals.** The evaluator's documented residuals include aggregate bound functions answering evaluated aggregates (declared bounds are not tracked), `TYPEOF` not reporting declared defined-type or interface names, and `ATAN2` and `BOUNDS` retained as non-standard extensions. The OWL export does not translate WHERE rule bodies.
- **The Java parser** is generated from the grammar contract and tracks the grammar rather than the full model API.
- **Hosted validation and the DPP / ESPR profile** are deferred; the browser validator signs receipts only in the CLI; an IDS checker is not packaged.

## Thank you

Expressir is an open source project of Ribose, and the 2026 work reflects the people who used the engine and its bindings, tested releases, reported failures on real schemas and populations, and contributed changes. The issue trackers on each repository remain the place where the 2027 programme is shaped; reports and proposals are welcome there.

## Where to start

The same engine is packaged for every tier:

```sh
gem install expressir            # Ruby
pip install expressir            # Python
npm install @expressir/expressir # TypeScript / wasm
cargo add expressir              # Rust
```

The engine is out now and the same core runs in the [browser playground](https://www.expressir.org/playground/).

- [SDKs and install](/sdk/) — every surface.
- [Standards and conformance](/standards/) — what is covered and how it is proven.
- [Use cases](/use-cases/) — where Expressir fits.
- [Why Expressir](/why/) — positioning and boundaries.
- [Source](https://github.com/expressir) — the engine, runtimes and website.
- Roadmap tracker: [expressir/expressir#968](https://github.com/expressir/expressir/issues/968).

If you are building agents, product-data pipelines or standards tooling on EXPRESS and STEP, we would like to hear what your layer needs next.
