---
layout: ../../layouts/UseCase.astro
title: "BIM and IFC"
description: "Parse, check, compare and export EXPRESS-based IFC schemas in your pipeline or the browser playground — schema semantics only; not a geometry engine or an IDS geometry checker."
eyebrow: "Use case · BIM & IFC"
audience: "BIM tool developers, IFC translators, and construction-tech teams"
related: ["digital-product-passport", "step-plm-interchange"]
---

## Who it's for

BIM tool developers, IFC translators and construction-tech teams that need fast
schema tooling around EXPRESS-based IFC schemas — in a backend service, a
desktop pipeline, or a browser page.

## The problem

IFC schemas are written in EXPRESS (ISO 10303-11), and IFC data files use the
STEP physical file format (an ISO 10303-21 exchange structure). Teams working
with IFC spend a lot of effort on the schema side — parsing, checking,
formatting, comparing versions, exporting JSON Schema or OWL, validating
instances — and usually end up with a language-specific parser that is hard to
run in the browser. IFC 4.4 is nearer-term and IFC 5 moves toward modular
schemas, so the tooling has to keep up with evolving schema sets.

<div class="callout coral">
<strong>Boundaries.</strong> Expressir is a semantic engine, not a geometry
kernel, and not an IDS geometry checker. It validates the schema and the
alphanumeric, schema-defined content of exchange files; geometry validation,
model coordination and visual checking belong to tools such as Solibri, the
buildingSMART validators and CAD kernels. IDS itself covers alphanumeric
information only — not geometry.
</div>

## What Expressir does

- **Any EXPRESS schema, including IFC 4.x.** Parse, statically check (with
  clause-cited notes and 1994/2004 dialect awareness), format with remark
  preservation, compare and patch, and flatten. The engine ships compiled schema
  sets over the 1,307-schema SMRL collection; IFC schemas are just EXPRESS.
- **Browser playground, offline.** The [playground](/playground/) runs the
  expressir-rs core compiled to wasm directly in the browser. Paste an IFC schema
  to parse, format, check, export JSON Schema 2020-12 or OWL 2 Turtle, and scan
  remarks — no server round-trip.
- **Instance validation.** IFC-SPF files are ISO 10303-21 exchange structures:
  parse them into an inventory, validate records against the schema's entities,
  type instances (including complex instances and SELECT membership), and check
  semantics with the clause-12 validator. The Python and TypeScript runtimes
  expose `parse_population`, `validate_population`, `type_population`,
  `validate_population_semantic` and `diff_population`.
- **ISO 10303-28 XML lineage.** IFC-XML has the same XML-representation lineage
  as ISO 10303-28; Expressir ships the clause 7 default binding, clause 9 uos
  emit/parse, the document envelope and the clause 8/10 configured binding.
- **Ontology and schema exports.** The OWL/RDF exporter generalizes the ifcOWL
  lineage from IFC to arbitrary EXPRESS; JSON Schema 2020-12, UML/XMI and
  EXPRESS-G SVG exports are available from the same schema model.
- **Editor tooling.** `expressir-lsp` gives editors diagnostics, navigation,
  rename, formatting and call hierarchy over EXPRESS schemas.

A schema check and population validation in Python:

```python
import expressir

schema_wire = expressir.parse_schema(open("IFC4X3_ADD2.exp").read())
findings = expressir.check(schema_wire, "2004")

population = open("model.ifc").read()
notes = expressir.validate_population_semantic(schema_wire, 0, population)
```

In the browser (TypeScript/wasm):

```ts
import { wireSchema, check } from "@expressir/expressir";

const wire = wireSchema(ifcSchemaSource);
const findings = check(wire, "2004");
```

## Roadmap and watch list

<div class="roadmap-list">
  <div class="roadmap-item">
    <strong>IFC 4.4 and IFC 5 watch</strong>
    <span class="roadmap-desc">IFC 4.4 is the nearer-term release; IFC 5 moves toward modular schemas. The parser and exporter track the published schema sets.</span>
    <span class="tag tag-coral">Watch</span>
  </div>
  <div class="roadmap-item">
    <strong>IDS 1.0 and 2.0 watch</strong>
    <span class="roadmap-desc">IDS 1.0 is the official information-delivery standard, with 1.1 and 2.0 on the buildingSMART roadmap. Expressir provides the schema semantics; an IDS checker is not packaged today.</span>
    <span class="tag tag-coral">Watch</span>
  </div>
  <div class="roadmap-item">
    <strong>MCP server</strong>
    <span class="roadmap-desc">Agent-callable access to parse, check and export operations for BIM tooling.</span>
    <span class="tag tag-coral">Roadmap</span>
  </div>
</div>

## Proof and receipts

- The wasm build runs the full engine in the browser — the playground is the
  same core the server runtimes use.
- **55.8×** faster remark attachment (541 ms → 9.7 ms); **0.26 s** incremental
  edit plus wire output against **~3.6 s** for a full 136-file parse.
- **LSP edit** latency 0.48 s → 0.34 s on the 600-entity fixture.
- **59** C ABI entry points; identical results across Ruby, Rust, Python,
  TypeScript/wasm.

## Related SDKs

- [TypeScript/wasm runtime](/sdk/#typescript) — browsers and Node
- [Python runtime](/sdk/#python) and [CLI](/sdk/#cli)
- [Standards and conformance](/standards/) — ISO 10303-11, -21, -28 and interop exports
- [IFC specifications](https://www.buildingsmart.org/standards/bsi-standards/industry-foundation-classes/)
  and [IDS](https://www.buildingsmart.org/standards/bsi-standards/information-delivery-specification-ids/)
  at buildingSMART
