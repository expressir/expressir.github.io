---
layout: ../../layouts/UseCase.astro
title: "Developer tools and LSP"
description: "Build editors, linters and schema tools on a stdio LSP 3.17 server, an incremental edit fast lane, clause-cited diagnostics, formatters and bindings in every language."
eyebrow: "Use case · Developer tools & LSP"
audience: "Editor and IDE plugin authors, tooling engineers, and schema-browser builders"
related: ["ai-and-mcp-agents", "schema-ci-and-governance"]
---

## Who it's for

Editor and IDE plugin authors, tooling engineers, and builders of schema
browsers, linters, documentation generators and code generators who need a
faithful, fast EXPRESS model behind their product.

## The problem

EXPRESS tooling is scarce. Editors historically have syntax highlighting at
best — no clause-aware diagnostics, no go-to-definition through `USE FROM` and
`REFERENCE FROM`, no cross-schema rename, no formatting. Re-parsing a large
schema on every edit is slow, and every editor plugin that reimplements the
grammar drifts from the standard and from the other tools.

## What Expressir does

- **`expressir-lsp` — a stdio language server, JSON-RPC 2.0, LSP 3.17.** It
  exposes the parser, checker and resolution machinery to editors:
  - diagnostics pushed on open/change/save and pulled through
    `textDocument/diagnostic` and `workspace/diagnostic` (with `resultId` /
    unchanged reports); every note carries its stable id and ISO 10303-11 clause;
  - document symbols for schemas, entities, types, functions, procedures, rules
    and attributes;
  - go-to-definition through the `USE` / `REFERENCE` ladder and its alias map,
    `declaration`, `typeDefinition` and `implementation` (the subtype entities of
    an entity);
  - references across all open documents, hover with a formatted schema excerpt,
    and rename across schemas — edits are applied in memory, every affected
    document is reparsed, `SchemaCompare` rejects unrelated removals, and the
    renamed schema is re-emitted through the formatter;
  - completion, signature help with the active parameter, and parameter-name
    inlay hints for functions, procedures, entity constructors and Annex B
    built-ins;
  - semantic tokens, document highlights, folding ranges and selection ranges;
  - whole-document formatting, range formatting over intersecting top-level
    declarations, and on-type line re-indentation;
  - code actions and quick fixes (missing `END_<kind>` terminator, deprecated
    inline `SUPERTYPE OF` rewritten as `SUBTYPE_CONSTRAINT`, WHERE labels
    outside the `WR<n>` pattern), reference-count code lenses, document links,
    and call hierarchy over functions and procedures;
  - workspace events: `willRenameFiles` renames a schema and every interface
    clause naming it; watched-file changes reload or close open documents; the
    `expressir` configuration section selects the checker dialect.
- **Incremental edit fast lane.** Document edits reduce to the minimal
  single-span byte edit and go through the core's `IncrementalSession`
  (`attached` / `apply_edit_attached`), hydrating the edited tree straight into
  the model with no wire JSON round trip. Wire output is identical to a full
  parse; a whole-document replacement or a failed edit falls back to a fresh
  native parse. The session is exposed as `IncrementalSession` in
  TypeScript/wasm and `Session` in Python. In the wasm build, `Session` (fixed
  for wasm32 in engine v2.5.35) re-parses the full source per edit through the
  walker — parsanol's incremental cache needs a monotonic clock that wasm32
  lacks — while native targets run the incremental session.
- **MCP access to the document engines.** `expressir mcp` exposes 21 stdio
  tools to agent hosts, including `lsp_symbols`, `lsp_inventory` and
  `lsp_rename_edits` alongside `check`, `format`, `evaluate` and `session`.
- **Diagnostics and static semantics.** The checker performs static,
  edition-aware semantic checks and expression type checking, with stable note
  ids and clause citations. Dialect selection (`1994` vs `2004`) is available
  in the CLI, the API and the LSP configuration.
- **Formatters.** The minimal-change formatter preserves every remark in its
  original position; the ELF pretty-print profile is available via
  `expressir format --profile elf --indent 4` and `PrettyFormatter`.
- **Bindings for every host.** Ruby gem, Rust crate, Python, TypeScript/wasm
  and the C ABI (59 entry points) expose the same engine. Navigation rows and
  rename edits are available from the bindings too: `lsp_symbols`,
  `lsp_inventory`, `lsp_rename_edits` in Python and TypeScript;
  `interface_dot` renders the interface graph; `schema_compare` and
  `schema_patch` support structural edits. The npm package
  (`@expressir/expressir` 2.5.24) wraps all 38 wasm exports and the wasm
  `Session` as `IncrementalSession`, and adds
  `formatWithOptions(wire, noRemarks, keepUntaggedRemarks)` for the formatter's
  full flag pair — the same pair as Ruby `format_model_hash`.
- **Distribution artifacts.** expressir-rs v2.5.37 ships `include/expressir.h`
  with the 68 `expr_*` C ABI functions and the `ExprSession`, `ExprSet` and
  `ExprBatch` handles; the `Dockerfile` builds a container with the CLI,
  `libexpressir.so` and the header; `packaging/homebrew/expressir.rb` is a
  Homebrew formula template. Compile against the header with
  `cc demo.c -I include -Ltarget/release -lexpressir -o demo`.

Launch the server from the Ruby gem:

```sh
gem install expressir
expressir-lsp
```

Navigation and rename edits in Python:

```python
import expressir

symbols = expressir.lsp_symbols(source)
inventory = expressir.lsp_inventory(source)
edits = expressir.lsp_rename_edits(source, "schema.exp")
```

An incremental edit session and the formatter flags in TypeScript/wasm:

```ts
import { IncrementalSession, formatWithOptions } from "@expressir/expressir";

// Strip tagged remarks, keep the source's own -- comments.
const formatted = formatWithOptions(wire, true, true);

const session = new IncrementalSession(source);
const result = session.applyEdit(startByte, endByte, replacement);
if (result.ok) {
  const wire = session.wire(); // identical to a full parse
}
session.close();
```

## Proof and receipts

- **LSP edit**: 0.4804 s → 0.3422 s (**28.8%** drop) on the 600-entity fixture;
  cold open 0.4807 s → 0.4347 s (measured 2026-12-31).
- **Incremental edit + wire**: **0.26 s** versus **~3.6 s** for a full 136-file
  SRL parse/normalize/extract pipeline.
- **Ruby warm hydration**: 1.53 s → 0.73 s.
- **Remark attach**: 541 ms → 9.7 ms (**55.8×**); arena memory **3.7× smaller**.
- The full LSP edit path is pinned by benchmarks and parity specs; the
  incremental session's wire output is compared to a full parse.

## Related SDKs

- [Ruby gem and CLI](/sdk/#ruby) — ships `expressir-lsp` and `expressir mcp`
- [TypeScript/wasm runtime](/sdk/#typescript) and [Python runtime](/sdk/#python)
- [MCP server](/sdk/#mcp) and [distribution artifacts](/sdk/#distribution)
- [LSP reference guide](https://github.com/expressir/expressir/blob/main/docs/_guides/reference/lsp.adoc)
- [Checker reference guide](https://github.com/expressir/expressir/blob/main/docs/_guides/reference/checker.adoc)
