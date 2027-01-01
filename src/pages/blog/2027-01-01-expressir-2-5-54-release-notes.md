---
layout: ../../layouts/BlogPost.astro
title: "Expressir 2.5.54 release notes"
description: "EXPRESS-G Annex D export and etassia DIM 0.2 rendering arrive in 2.5.54, alongside the 2.5.51–2.5.53 patch train: Part 21 archives, SHACL and JSON-LD, 2027 profiles, HTTP API, remote MCP, the conformance matrix and performance work."
authors:
  - Ribose
date: 2027-01-01
---

Expressir **2.5.54** is released on 2027-01-01 as 12 prebuilt RubyGems
entries — the source gem plus 11 platform gems covering Ruby 3.2 through 4.1
on Linux, macOS and Windows. It closes the 2.5.51–2.5.53 patch train and
adds the EXPRESS-G export surface, the etassia-backed DIM 0.2 renderer and
the layout fixes validated against ISO 10303-11 Annex D.

## What's new in 2.5.54

### EXPRESS-G export, everywhere

- **Entity, schema and page documents.** The Annex D emitter produces DIM 0.2
  entity-level diagrams (entities, constructed and simple types, subtype
  constraints, inter-schema reference symbols and frames, role names,
  cardinalities and `(DER)`/`(INV)`/`(RT)` markers), schema-level diagrams
  with `USE FROM` and `REFERENCE FROM` interfaces, and page documents from a
  schema's `__expressg` remark blocks with `.svgmap` hotspot links and
  cross-page connectors.
- **CLI.** `expressir export-expressg` emits DIM 0.2 JSON or SVG;
  `--page`, `--all-pages` and `--remark-plan` select the page pipeline, and
  `--manifest` records each page's path, SHA-256, page number and ordinals.
  `expressir export-expressg-svg` renders a schema's entity diagram directly
  to SVG.
- **MCP.** The `interop` tool accepts `expressg_dim` (the DIM 0.2 document)
  and `expressg` (the rendered SVG), so agents can request EXPRESS-G output
  alongside JSON Schema, OWL, SHACL, JSON-LD, XSD and UML/XMI.
- **Rendering through etassia.** EXPRESS-G SVG is laid out and drawn by
  etassia's DIM 0.2 renderer and elkr layout; the in-gem SVG layout code is
  retired. Missing or pre-DIM-0.2 engines fail with typed errors naming the
  required engine, and renderer-dependent specs skip cleanly when no engine
  is installed.
- **Readable layouts.** Emitted graphs request a left-to-right layered layout
  with orthogonal edge routing and node/layer spacing. ONEOF and AND branch
  markers (`1` and `&`) are emitted once per branch group instead of once per
  subtype edge. Labels avoid node outlines and each other, edges distribute
  across shared node sides, and labels paint above all routes and nodes.

### Release train 2.5.51–2.5.53

The patch releases between 2.5.50 and 2.5.54 brought the rest of the 2027
workstreams:

- **2.5.51** — ISO 10303-21 `.stpz` ZIP archive reading, header signature
  lines and `SCHEMA_POPULATION`; evaluator support for declared type
  identity on simple values, nested constants and `ALIAS`; and the second
  batch of configured Part 28 D-04 residuals.
- **2.5.52** — performance work: cached LSP document symbols and text-only
  documents for rename math, child-bearing-only model traversal, an
  index path that stops formatting every node, and faster remark attachment
  (LSP cold open 0.435 s → 0.226 s, LSP edit 0.342 s → 0.081 s in the
  published audit).
- **2.5.53** — SHACL 1.0 and JSON-LD export plus the 2027 vertical profiles
  (`dpp-espr`, `ap242`, `ifc`); an HTTP API service tier, remote MCP
  Streamable HTTP and agent packaging; the oracle differential harness and
  public conformance matrix; the EXPRESS-G DIM 0.2 emitters and page plan;
  a native direct-model `Parser.from_exp` lane and linear `LineWrapper`;
  a linear Ruby checker walk reusing the retained core wire; native LSP
  symbol and rename delegation with cheaper rename verification; and
  rewritten references on `PatchSchema` `RENAME`.

## Verification and compatibility

- The DIM 0.2 documents validate against the `dim-0.2.schema.json` schema,
  and the rendered Annex J fixtures, j-example schema/entity diagrams and
  `set_theory_schema` entity and page diagrams were checked against the
  Annex D figures and the reference diagrams for symbols, line styles,
  endpoint glyphs, labels and branch markers.
- `ENGINE-COMPAT.json` and `server.json` are refreshed for the 2.5.54 train:
  the Ruby gem is 2.5.54, with the engine-compat pins unchanged (ext and
  crates v2.5.34, npm `@expressir/expressir` 2.5.24, PyPI `expressir`
  2.5.26). The latest Rust core release is `expressir-rs` v2.5.37.
- The Ruby gem still ships with no runtime dependency on etassia: rendering
  SVG requires an etassia engine carrying DIM 0.2 support, discovered from
  `EXPRESSIR_ETASSIA_BIN`, the installed gem/native wrapper, or `PATH`.

## Upgrade

```shell
gem install expressir -v 2.5.54
```

Pin the GitHub Action to the matching release tag:

```yaml
- uses: expressir/expressir@v2.5.54
  with:
    paths: schemas/**/*.exp
    dialect: '2004'
    format: sarif
    output: expressir.sarif
```

See the [2.5.54 release](https://github.com/expressir/expressir/releases/tag/v2.5.54)
and the [v2.5.50…v2.5.54 changelog](https://github.com/expressir/expressir/compare/v2.5.50...v2.5.54)
for every merged change. The current runtime matrix and release versions are
on the [Standards page](/standards/), and the command surfaces are documented
in the [SDK guide](/sdk/) and the
[EXPRESS-G guide](https://github.com/expressir/expressir/blob/main/docs/_guides/interop/express-g-svg.adoc).
