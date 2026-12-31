---
layout: ../../layouts/UseCase.astro
title: "STEP and PLM interchange"
description: "Part 21 reading and validation, Part 28 XML, XSD derivation and longform flattening for AP203, AP214 and AP242 schemas — in one engine, in every language."
eyebrow: "Use case · STEP & PLM interchange"
audience: "PLM and CAD data-exchange engineers, STEP translators, and manufacturing pipelines"
related: ["digital-product-passport", "schema-ci-and-governance"]
---

## Who it's for

PLM and CAD data-exchange teams building STEP translators, import/export
pipelines and validation services for AP203, AP214 and AP242 — and standards
engineers who need the normative transformations (longform, Part 28 XML, XSD,
MIM mappings) on the same footing as the schema itself.

## The problem

Moving product data between CAD and PLM systems means handling both halves of
ISO 10303: the EXPRESS schemas and the exchange structures that reference them.
Part 21 `.p21` files carry headers, anchors, references, named data sections and
typed records; Part 28 XML carries the same information as schema-derived XML;
longform schemas are produced by the Annex G rules; XSD and MIM mappings have
their own conventions. Most toolchains implement one piece in one language, drift
from the others, and cannot run in a browser or in a Python service without a
rewrite.

## What Expressir does

- **ISO 10303-21 reader and validator.** The reader parses headers, simple and
  complex instances, nested lists, references, typed parameters, enumerations and
  binaries. The validator maps records to EXPRESS attributes in clause 12 order
  (supertype attributes first, derived slots `*`, inverse attributes unmapped)
  and reports arity, unknown-entity, unknown-reference, enum-value and
  derived-slot notes. Semantic typing covers value/type conformance, complex
  instances and SELECT membership; population-scale rule checking evaluates
  UNIQUE rules and global rules.
- **Edition-3 exchange structures.** Named DATA sections, ANCHOR and REFERENCE
  sections, constants and signature lines are parsed and round-tripped, with
  byte-stable JSON receipts for dataset validation. `expressir population
  validate MANIFEST` validates every file in a dataset manifest; `expressir
  population diff FILE_A FILE_B` compares two populations by instance.
- **ISO 10303-28 XML.** The default clause 7 binding derives an XML Schema;
  `Expressir::P28::Uos.emit` / `.parse` emit and read clause 9 instance XML with
  a value-identical round trip; `Expressir::P28::Document` wraps the clause 5 /
  9.2.1 document envelope. The clause 8/10 configured binding is implemented as
  a configuration language (`Expressir::P28::Configuration`,
  `ConfiguredUos`, and the `configuration:` keyword on the XSD and uos faces).
- **XSD derivation.** `expressir xsd schema.exp -o schema.xsd` writes an XML
  Schema rendering of an EXPRESS schema (entities as elements/complex types,
  substitution groups for subtypes, enumeration facets).
- **Longform flattening (SHTOLO).** `expressir flatten` converts a multi-schema
  shortform root into an ISO 10303-11:1994 longform schema via the two stages of
  Annex G; `expressir expand` writes the interface closure as one concatenated
  artifact.
- **MIM mappings and cross-references.** `expressir mapping_validate PATH`
  resolves every `<<express:SCHEMA.ITEM,ITEM>>` link in a module `mapping.yaml`
  against its ARM/MIM closure. Instance-level ARM/MIM correspondence is checked
  by mapping verification over Part 21 populations. The eengine-style
  cross-reference report is available as `expressir.xref(schema, population)` in
  Python and `xref(schemaSource, populationSource)` in TypeScript.
- **AP203, AP214 and AP242 schemas.** The engine parses and checks the EXPRESS
  schemas themselves — including 1994 and 2004 dialect awareness — and ships
  compiled schema sets for the full 1,307-schema SMRL collection.
- **Legacy interoperability.** `expressir compare` emits the `schema.changes`
  report that eengine produces, `expressir changes import-eengine` converts
  eengine comparison XML into EXPRESS Changes YAML, and registered divergences
  from strict standard readings are documented and pinned by specs.

A Part 21 and Part 28 round trip:

```ruby
schema = Expressir::Express::Parser.from_file("ap242.exp").schemas.first
population = Expressir::P21::Parser.parse(File.read("model.p21"))

notes = Expressir::P21::Validator.validate(population, schema, short_names: { "CPT" => "cartesian_point" })
xml  = Expressir::P28::Uos.emit(population, schema)
back = Expressir::P28::Uos.parse(xml, schema)
```

And the same work from the CLI:

```sh
expressir validate load ap242.exp
expressir xsd ap242.exp -o ap242.xsd
expressir p28 xsd ap242.exp -o ap242.p28.xsd
expressir p28 emit ap242.exp model.p21 -o model.uos.xml
expressir p28 parse ap242.exp model.uos.xml -o roundtrip.p21
expressir population validate dataset.yaml -o receipt.json
expressir flatten ap242.exp --output ap242_lf.exp --longform_name ap242_lf
```

## Roadmap

<div class="roadmap-list">
  <div class="roadmap-item">
    <strong>AP242 Edition 5 watch</strong>
    <span class="roadmap-desc">Edition 4 was published in 2025; Edition 5 is in development. The engine tracks the published schemas as they land.</span>
    <span class="tag tag-coral">Watch</span>
  </div>
  <div class="roadmap-item">
    <strong>MCP server</strong>
    <span class="roadmap-desc">Agent-callable access to parse, validate and convert Part 21 and Part 28 data.</span>
    <span class="tag tag-coral">Roadmap</span>
  </div>
</div>

## Proof and receipts

- **6/6** Part 21 annex fixtures (annexes E, H, I, J) parse to byte-identical
  trees on the compiled PARG grammar and the Ruby grammar; embedded accept/reject
  tests run at artifact compile time.
- The longform output is differential-tested against eengine (`eengine --compare`
  reports no differences on the `description_assignment` reference artifact).
- The SRL 136-file parse/normalize/extract pipeline runs in **~3.6 s CPU**; the
  arena is **3.7× smaller** and an incremental edit plus wire output takes
  **0.26 s**.
- **59** C ABI entry points; the same operations over Python, TypeScript/wasm,
  Ruby and Rust.

## Related SDKs

- [Python runtime](/sdk/#python) — `expressir.parse_population`, `validate_population`, `xref`, `uos_xml`, `xsd_xml`
- [TypeScript/wasm runtime](/sdk/#typescript) — the same engine in Node and the browser
- [CLI](/sdk/#cli) and [Ruby gem](/sdk/#ruby)
- [Part 21 guide](/guide/part21/) and the
  [Part 21 reference](https://github.com/expressir/expressir/blob/main/docs/_guides/reference/p21.adoc)
