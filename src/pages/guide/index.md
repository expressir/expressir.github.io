---
layout: ../../layouts/Guide.astro
description: "The Expressir docs hub: getting started, architecture, Part 21, and guides by language — Ruby, Rust, Python, TypeScript/wasm, CLI, LSP — plus standards coverage and the use cases."
---

# Expressir documentation

Expressir is the open, independent semantic engine for EXPRESS (ISO 10303-11) and
STEP (ISO 10303-21/28): one Rust core shipped for Ruby, Rust, Python,
TypeScript/wasm and C.

## Start here

- [Getting started](/guide/getting-started/) — install and run Expressir from every tier.
- [Architecture](/guide/architecture/) — the single core, the six operations, and the wire contracts.
- [Part 21 populations](/guide/part21/) — ISO 10303-21 exchange structures and the parity gate.

## Guides by language and surface

<div class="hub-grid">
  <a class="hub-card" href="https://github.com/expressir/expressir/tree/main/docs/_guides/ruby-api" target="_blank" rel="noopener">
    <strong>Ruby</strong>
    <span>The gem, the Ruby API guides (parsing, repository, formatting, search) and Liquid templates.</span>
  </a>
  <a class="hub-card" href="https://github.com/expressir/expressir-rs#readme" target="_blank" rel="noopener">
    <strong>Rust</strong>
    <span>The core crate: ParsedTree, model wire, and the incremental session.</span>
  </a>
  <a class="hub-card" href="https://github.com/expressir/expressir-py#readme" target="_blank" rel="noopener">
    <strong>Python</strong>
    <span>The expressir package over the stable C ABI and the PyO3 module.</span>
  </a>
  <a class="hub-card" href="https://github.com/expressir/expressir-ts#readme" target="_blank" rel="noopener">
    <strong>TypeScript / wasm</strong>
    <span>@expressir/expressir for Node and the browser, from the wasm build of the core.</span>
  </a>
  <a class="hub-card" href="https://github.com/expressir/expressir/tree/main/docs/_guides/cli" target="_blank" rel="noopener">
    <strong>CLI</strong>
    <span>Formatting, validation, coverage, benchmarking and change management guides, plus the MCP server, GitHub Actions with SARIF, and validation receipts.</span>
  </a>
  <a class="hub-card" href="https://github.com/expressir/expressir/blob/main/docs/_guides/reference/lsp.adoc" target="_blank" rel="noopener">
    <strong>LSP</strong>
    <span>expressir-lsp: the stdio language server, its capabilities and latency receipts.</span>
  </a>
</div>

## Reference

<div class="hub-grid">
  <a class="hub-card" href="https://github.com/expressir/expressir/blob/main/docs/_guides/reference/checker.adoc" target="_blank" rel="noopener">
    <strong>Checker</strong>
    <span>Clause-cited static checks, note ids and dialect awareness.</span>
  </a>
  <a class="hub-card" href="https://github.com/expressir/expressir/blob/main/docs/_guides/reference/evaluator.adoc" target="_blank" rel="noopener">
    <strong>Evaluator</strong>
    <span>EXPRESS clauses 12–16: expressions, functions, built-ins and WHERE rules.</span>
  </a>
  <a class="hub-card" href="https://github.com/expressir/expressir/blob/main/docs/_guides/reference/p21.adoc" target="_blank" rel="noopener">
    <strong>Part 21</strong>
    <span>Exchange-structure reader, validator, typing and the annex corpus.</span>
  </a>
  <a class="hub-card" href="https://github.com/expressir/expressir/blob/main/docs/_pages/p28.adoc" target="_blank" rel="noopener">
    <strong>ISO 10303-28</strong>
    <span>The default binding, instance XML, the document envelope and the configured binding.</span>
  </a>
  <a class="hub-card" href="https://github.com/expressir/expressir/tree/main/docs/_guides/interop" target="_blank" rel="noopener">
    <strong>Interop exports</strong>
    <span>JSON Schema 2020-12, OWL 2 Turtle, UML/XMI and EXPRESS-G SVG mapping decisions.</span>
  </a>
  <a class="hub-card" href="https://github.com/expressir/expressir/tree/main/docs/_guides/compat" target="_blank" rel="noopener">
    <strong>Compatibility</strong>
    <span>Toolchain mapping, interchange formats and the divergence register.</span>
  </a>
</div>

## Across the site

- [Use cases](/use-cases/) — who Expressir is for: AI and MCP agents, schema CI, STEP and PLM interchange, digital product passport, BIM and IFC, developer tools and LSP.
- [SDKs and install](/sdk/) — every surface, install snippets and the capability matrix.
- [Standards and conformance](/standards/) — what is covered today, the corpus, the scoreboard and the roadmap.
- [Why Expressir](/why/) — positioning, receipts and how it relates to other tools.
- [Playground](/playground/) — format, check and export an EXPRESS schema (JSON Schema, OWL), scan its remarks, or inspect and validate an ISO 10303-21 population, with the engine compiled to wasm in your browser.
- [Browser validator](/validate/) — check a schema and Part 21 population offline, generate a deterministic canonical JSON receipt with SHA-256 digests, and verify a receipt against the current inputs.
- [MCP server](/mcp/) — `expressir mcp`: the 21-tool stdio MCP server, client configuration, tool catalog and an agent workflow.
- [Blog](/blog/) — releases and announcements.
