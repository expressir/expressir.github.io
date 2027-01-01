---
layout: ../../layouts/BlogPost.astro
title: "Expressir 2.5.55 release notes"
description: "Expressir 2.5.55 and the expressir-rs v2.5.38 engine land the full 2027 overparity wave: EXPRESS-G DIM 0.2 across every tier, OWL 2 and UML/XMI export, bidirectional short/long conversion, edition migration, schema slices, SARIF and validation receipts, the hosted validation service and hardened RefPath conformance."
authors:
  - Ribose
date: 2027-01-01
---

Expressir **2.5.55** is released on 2027-01-01 as the next patch release in
the 12-gem train (the source gem plus prebuilt platform gems for Ruby 3.2
through 4.1 on Linux, macOS and Windows), paired with **expressir-rs
v2.5.38**. It closes the 2027 overparity wave across the Rust core, the
Ruby gem, the C ABI, Python, TypeScript/wasm and the CLI.

## What's new in 2.5.55

### EXPRESS-G DIM 0.2 on every tier

- **Rust core, C ABI, PyO3 and wasm.** The EXPRESS-G (ISO 10303-11:2004
  Annex D) emitters now live in the Rust core alongside the Ruby
  `Expressir::Interop::Expressg` implementation, with byte-for-byte parity
  over the Annex J, j-example, `set_theory_schema` and construct-rich
  fixtures. The C ABI and PyO3 expose entity, schema and page documents
  plus the etassia renderer bridge; wasm exposes DIM emission.
- **Annex D gaps and corpus gate.** The emitter closes the Annex D gaps
  from the JSDAI comparison (abstract-entity markers on their own line,
  orthogonal layouts, single branch markers, gated HTTP spec) and adds a
  corpus regeneration check so diagram changes stay reviewable.
- **Python and TypeScript packages.** `expressir-py` and
  `@expressir/expressir` wrap the new EXPRESS-G entries and refresh their
  pinned engine and vendored wasm.

### Interchange formats

- **OWL 2 export scope.** The OWL 2 exporter covers the full cross-tier
  scope in both Ruby and the Rust core, including the parity port guarded
  by the grammar no-drift gate.
- **UML/XMI 2.5.1 export.** The complete UML/XMI 2.5.1 export scope is
  available from the Ruby gem.
- **SHACL 1.0 and JSON-LD.** SHACL shapes and JSON-LD contexts are exposed
  consistently from the Rust core, C ABI, PyO3, wasm and the Python and
  TypeScript bindings.
- **Bidirectional short-form/long-form conversion.** `decompose` and
  `equivalence` convert between short-form and long-form names in both
  directions, with a round-trip gate covering the equivalence classes.
- **ISO 10303-11 edition migration.** Transforms migrate schemas between
  the 1994 and 2004 editions, including where-rule, entity and select
  rewrites.
- **Schema slices.** `expressir slice` extracts a minimal declaration
  closure for a requested schema or entity set, with cross-references
  resolved.

### CLI and validation services

- **CLI parity commands.** `expressir dot`, `xref`, `list` and
  `concat-compare` expose the eengine operations to shell pipelines, with
  deterministic ordering and JSON output.
- **SARIF 2.1.0 and validation receipts everywhere.** The SARIF renderer
  and the clause-cited receipt engine are ports of the Ruby
  `CheckSarif`/`ValidationReceipt` surfaces into the Rust core, C ABI,
  PyO3, wasm and CLI. Models above the native size gate honour
  hydrate-only mappings, and receipts verify file digests, findings and
  signatures deterministically.
- **Hosted validation service.** The HTTP API service tier ships with
  inline receipts, a rate limiter and a self-hostable container recipe,
  alongside remote MCP Streamable HTTP and the SDK capability matrix
  documenting core API versus orchestration boundaries.
- **RefPath and MIM conformance.** The RefPath validator applies select
  membership, BASED_ON chains, subtype target compatibility, built-in
  targets and attribute-qualified continuity; the MIM drift ledger and
  corpus regression specs classify the remaining external-reference
  divergences.

### Part 28 and the engine

- **P28 D-04 residuals.** Configured-binding residuals for Part 28 edit
  and validation paths are closed, with the CR oracle differential
  workflow running the live eengine/EEP comparisons on schedule.
- **Performance.** Indexed Part 21 validator lookups, faster `xref`
  used-in resolution and trimmed hydration fixed costs.
- **Distribution.** `expressir-rs` v2.5.38 publishes the container image
  and Homebrew formula artifacts through the distribution workflow.
- **Compatibility.** Expressir works around the lutaml 0.12.84
  hydrate-only emission regression (lutaml/lutaml#2169), so the core parse
  path stays green on the latest gem set.

## Upgrade

```shell
gem install expressir -v 2.5.55
```

Pin the GitHub Action to the matching release tag:

```yaml
- uses: expressir/expressir@v2.5.55
  with:
    paths: schemas/**/*.exp
    dialect: '2004'
    format: sarif
    output: expressir.sarif
```

See the [2.5.55 release](https://github.com/expressir/expressir/releases/tag/v2.5.55),
the [expressir-rs v2.5.38 release](https://github.com/expressir/expressir-rs/releases/tag/v2.5.38)
and the [v2.5.54…v2.5.55 changelog](https://github.com/expressir/expressir/compare/v2.5.54...v2.5.55)
for every merged change. The current runtime matrix and release versions
are on the [Standards page](/standards/), and the command surfaces are
documented in the [SDK guide](/sdk/).
