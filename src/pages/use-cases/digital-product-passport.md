---
layout: ../../layouts/UseCase.astro
title: "Digital product passport"
description: "Readiness for ESPR and the 2027 battery passport: schema-backed product data validation with deterministic receipts, and JSON Schema, OWL and Part 28 XML exports from one engine."
eyebrow: "Use case · Digital product passport"
audience: "Manufacturing data teams, ESPR/DPP implementers, and product-data architects"
related: ["step-plm-interchange", "bim-ifc"]
---

## Who it's for

Manufacturing data teams preparing product-data pipelines for the EU
Ecodesign for Sustainable Products Regulation (ESPR) and the battery passport,
plus product-data architects who need the data to be validated against the same
standards-based schemas across suppliers, tools and languages.

## The problem

The EU ESPR Digital Product Passport (DPP) makes product data machine-readable
and supply-chain accessible, with the battery passport mandatory from
[18 February 2027](https://eur-lex.europa.eu/eli/reg/2023/1542/oj) under the
Batteries Regulation. ESPR itself is
[Regulation (EU) 2024/1781](https://eur-lex.europa.eu/eli/reg/2024/1781/oj), and
ISO/TC 184/SC 4 — the committee behind STEP — has a liaison with ISO/IEC JTC 5 on
DPP. Product data already lives in ISO 10303 models: AP242 schemas, MIM
mappings, Part 21 populations.

The gap is a deterministic semantic layer underneath the passport: a way to parse
and validate the schema-backed product data, evaluate its rules, and emit the
same data as JSON, RDF/OWL or XML — reproducibly, from any language, without a
vendor lock-in.

## What Expressir does

Expressir is the open semantic engine for the schemas and populations behind
product data. It is **enablement infrastructure**, not a certification body:
Expressir validates data against EXPRESS schemas and emits interchange formats;
it does not issue a passport or certify a product.

- **Schema-backed validation.** Parse EXPRESS schemas with the full ISO 10303-11
  parser and static checker, validate Part 21 populations against them
  (`Expressir::P21::Validator`), type every instance (including complex
  instances and SELECT membership), and evaluate entity WHERE rules over the
  population with `Expressir::Eval::Rules.check`. Population-scale checking
  covers UNIQUE rules and global rules.
- **Deterministic receipts.** `expressir population validate dataset.yaml`
  validates every file in a dataset manifest and writes a byte-stable receipt
  JSON, exiting 1 on errors. `expressir receipt MANIFEST` builds the unified
  workspace receipt (canonical JSON, structured for signing) for schemas,
  instance datasets and mapping tables; `expressir receipt FILE...` emits a
  clause-cited validation receipt with SHA-256 input digests and an optional
  Ed25519 signature that `expressir verify-receipt` verifies offline.
  `expressir population diff` compares two populations by instance.
- **Exports for DPP pipelines.** One engine renders the same schema and data as
  [JSON Schema 2020-12](/standards/#json-schema),
  [OWL 2 Turtle](/standards/#owl),
  [ISO 10303-28 XML](/standards/#iso-10303-28) (default and configured
  bindings), XSD, UML/XMI and EXPRESS-G SVG — through the CLI
  (`expressir export-json-schema`, `export-owl`, `p28 emit`, `xsd`) and through
  the Ruby, Python, TypeScript/wasm and Rust APIs.
- **The digital thread, reproduced.** Every runtime returns the same model-hash
  wire JSON, so a schema checked in a Rust build step, a Python validation job
  and a TypeScript service is the same data. The TypeScript/wasm runtime and the
  [browser playground](/playground/) run offline.

A validation and export pass in Ruby:

```ruby
schema = Expressir::Express::Parser.from_file("product_data.exp").schemas.first
population = Expressir::P21::Parser.parse(File.read("battery.p21"))

notes = Expressir::P21::Validator.validate(population, schema)
violations = Expressir::Eval::Rules.check(population, schema)
```

```sh
expressir population validate dataset.yaml -o receipt.json
expressir export-json-schema product_data.exp -o product_data.schema.json
expressir export-owl product_data.exp -o product_data.ttl
expressir p28 emit product_data.exp battery.p21 -o battery.uos.xml
```

## Roadmap

<div class="roadmap-list">
  <div class="roadmap-item">
    <strong>DPP / ESPR profile</strong>
    <span class="roadmap-desc">A packaged validation and export profile for DPP payloads, together with worked examples for ESPR-aligned product data.</span>
    <span class="tag tag-coral">Roadmap</span>
  </div>
  <div class="roadmap-item">
    <strong>Hosted validation</strong>
    <span class="roadmap-desc">A managed endpoint for the same deterministic checks and receipts.</span>
    <span class="tag tag-coral">Roadmap</span>
  </div>
</div>

The MCP server ships in expressir 2.5.56 (`expressir mcp`) and validation
receipts sign and verify today; the DPP / ESPR profile and hosted validation
remain roadmap items. Expressir makes no regulatory compliance or certification
claims for any product data set.

## Proof and receipts

- **Byte-stable JSON receipts** for dataset validation; repeating the same run
  produces the same bytes.
- **6/6** Part 21 annex fixtures parse to byte-identical trees across the
  compiled PARG grammar and the Ruby grammar; the Annex B built-in coverage
  matrix is mutation-tested against ISO 10303-11 clauses 14–16.
- **~3.6 s CPU** for the SRL 136-file parse/normalize/extract pipeline; **0.26 s**
  for an incremental edit plus wire output; **3.7× smaller** arena memory.
- **59** C ABI entry points and the same operations in Ruby, Rust, Python and
  TypeScript/wasm.

## Related SDKs

- [SDKs and install](/sdk/) — CLI, Ruby, Rust, Python, TypeScript/wasm
- [STEP and PLM interchange](/use-cases/step-plm-interchange/) — Part 21, Part 28, longform, MIM
- [Standards and conformance](/standards/) — what is covered today
