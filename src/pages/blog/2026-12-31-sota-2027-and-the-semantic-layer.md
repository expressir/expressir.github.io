---
layout: ../../layouts/BlogPost.astro
title: "SOTA 2027 and the semantic layer"
description: "AI agents need a deterministic, schema-grounded semantic layer for EXPRESS and STEP. Here is the 2027 thesis: clause-cited validation and evaluation, every normative interchange format, one Rust core in every language — and what comes next."
authors:
  - Ribose
date: 2026-12-31
---

Two shifts are reshaping how engineering data gets validated.

The first is in how software talks to CAD. Agent-to-CAD integration is converging
on the [Model Context Protocol](https://modelcontextprotocol.io/) (MCP): vendors
are shipping MCP servers, and the ecosystem already has many CAD MCP servers — but
none of them offer standards-grade EXPRESS and STEP schema semantics. At the same
time, research on agentic engineering is calling for schema-grounded agents with a
deterministic validation layer underneath LLM workflows.

The second is regulatory. The EU Ecodesign for Sustainable Products Regulation
([ESPR](https://eur-lex.europa.eu/eli/reg/2024/1781/oj)) puts product data at the
centre of the digital product passport, with the battery passport mandatory from
[18 February 2027](https://eur-lex.europa.eu/eli/reg/2023/1542/oj) under the
Batteries Regulation. ISO/TC 184/SC 4 — the committee behind STEP — has a liaison
with ISO/IEC JTC 5 on the DPP, and the product data itself still lives in ISO 10303
models.

Both shifts need the same thing: an authoritative, deterministic reading of the
EXPRESS schemas and the STEP exchange structures that encode product data.
**Expressir's 2027 thesis is that this layer must be open, independent,
multi-language and clause-cited.** That is what we are building.

## What a semantic layer has to do

An LLM can write plausible EXPRESS, but plausibility is not conformance. A schema
edit can break a WHERE rule, a subtype constraint or an interface contract; a
`.p21` file can carry a record that looks right and violates clause 12 slot
mapping or a SELECT membership rule. Counting on the model to notice is not a
validation strategy.

The semantic layer underneath the agent has to be deterministic and complete:

- **Read the standard, not an approximation.** Parse EXPRESS
  ([ISO 10303-11](https://www.iso.org/standard/38047.html)) with its 1994 and
  2004 dialects, and the Part 21 clear-text exchange structure
  ([ISO 10303-21](https://www.iso.org/standard/63141.html)) that carries the
  instances.
- **Check and cite the clause.** Static checks must carry stable note ids, a
  severity and the ISO 10303-11 clause they enforce — and the same checks must
  run over the model in every language.
- **Evaluate, not just lint.** A schema-aware evaluator executes expressions,
  functions and procedures (clauses 12 and 13), the built-in functions and
  procedures of clauses 14–16, and evaluates entity WHERE rules over Part 21
  populations.
- **Validate populations deterministically.** Structural validation in clause 12
  order, semantic typing (complex instances, ONEOF, SELECT membership), and
  population-scale UNIQUE and global rules — with byte-stable receipts.
- **Speak every normative format.** [ISO 10303-28](https://www.iso.org/standard/40646.html)
  XML with the default and configured bindings (clauses 8 and 10), XSD, SHTOLO
  Annex G longform, MIM mappings, plus JSON Schema 2020-12, OWL 2 Turtle, UML/XMI
  and EXPRESS-G SVG.
- **Run everywhere with the same answer.** One Rust core, shipped as a Ruby gem,
  a Rust crate, Python wheels, a TypeScript/wasm package, a browser playground, a
  CLI and a stable C ABI — all exchanging the same model-hash wire JSON.

## Why Expressir

Expressir is the only independent, open, multi-language EXPRESS and STEP semantic
platform. It is not tied to a CAD vendor or a file translator; it is
infrastructure any tool can embed. That independence matters precisely because
the layer sits underneath everyone's agents, pipelines and passports.

The receipts are measured, not asserted. As of 2026-12-31:

- the 136-file SRL parse/normalize/extract pipeline runs in **~3.6 s CPU**;
- an incremental edit plus wire output takes **0.26 s**;
- remark attachment fell from 541 ms to **9.7 ms** (**55.8×**), with arena memory
  **3.7× smaller**;
- Ruby warm hydration fell from 1.53 s to **0.73 s**;
- LSP edit latency fell from 0.48 s to **0.34 s**.

And it is honest about its edges: Expressir is **not a geometry kernel**. It is the
semantic layer for the schemas and exchange structures that carry geometry, and it
complements OCCT, ODA, CADIQ and buildingSMART validators rather than replacing
them. Where legacy reference tools such as
[eengine](https://github.com/expresslang/eengine-releases) or
[STEPcode](https://github.com/stepcode/stepcode) and the standard disagree,
Expressir follows the standard and registers the divergence.

## The market context for 2027

Three standards tracks set the agenda:

- **AP242.** Edition 4 was published in 2025
  ([ISO 10303-242:2025](https://www.iso.org/standard/84300.html)); Edition 5 is in
  development. The engine tracks the published schema sets as they land.
- **IFC.** IFC 4.4 is the nearer-term release; IFC 5 moves toward modular schemas.
  IDS 1.0 is the official
  [Information Delivery Specification](https://www.buildingsmart.org/standards/bsi-standards/information-delivery-specification-ids/),
  with 1.1 and 2.0 on the roadmap. Expressir supplies the schema semantics for
  [IFC's EXPRESS schemas](https://www.buildingsmart.org/standards/bsi-standards/industry-foundation-classes/);
  geometry checking and model coordination belong to dedicated tools.
- **DPP.** ESPR and the 2027 battery passport need schema-backed validation and
  portable exports — JSON Schema, OWL, Part 28 XML.

## What comes next

Today's engine already does the hard part. Nothing on this list is shipped yet:

- **MCP server — roadmap.** A Model Context Protocol server exposing parse,
  check, evaluate, export and validate operations as agent tools. Python,
  TypeScript/wasm and the CLI already run offline today.
- **Hosted / CI validation — roadmap.** A managed endpoint for the same
  deterministic checks and receipts, for repositories that cannot install a
  runtime.
- **DPP / ESPR profile — roadmap.** A packaged validation and export profile for
  digital product passport payloads, alongside the standards exports that exist
  today.
- **Standards conformance — continuous.** AP242 Edition 4/5, IFC 4.4/IFC 5 and
  IDS 1.0/2.0 stay on the watch list; the conformance corpus, scoreboard and
  divergence register keep each claim pinned.

## Try it today

The engine is out now — `gem install expressir`, `pip install expressir`,
`npm install @expressir/expressir`, `cargo add expressir` — and the same core runs
in the [browser playground](https://www.expressir.org/playground/).

- [SDKs and install](https://www.expressir.org/sdk/) — every surface.
- [Standards and conformance](https://www.expressir.org/standards/) — what is
  covered and how it is proven.
- [Use cases](https://www.expressir.org/use-cases/) — where Expressir fits.
- [Why Expressir](https://www.expressir.org/why/) — positioning and boundaries.
- [Source](https://github.com/expressir) — the engine, runtimes and website.

If you are building agents, product-data pipelines or standards tooling on
EXPRESS and STEP, we would like to hear what your layer needs next. Issues and
pull requests are welcome on each repository.

## Update (2026-12-31)

After this post was published, four of the roadmap items above shipped the same
day: the stdio MCP server (`expressir mcp`, 21 tools), SARIF 2.1.0 output with
the composite GitHub Action, deterministic clause-cited validation receipts
with optional Ed25519 signatures, and the Rust distribution artifacts (C ABI
header, Dockerfile, Homebrew formula template). They landed in expressir 2.5.50
and expressir-rs v2.5.36. Hosted validation and the DPP / ESPR profile remain
on the roadmap.
