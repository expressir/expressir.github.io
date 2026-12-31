---
layout: ../layouts/Markdown.astro
title: "About Expressir"
description: "About Expressir: the name, logo, mission, ecosystem and how to get involved."
eyebrow: "About"
---

# About Expressir

## The mission

**Expressir** is the open, independent semantic engine for EXPRESS (ISO 10303-11)
and STEP (ISO 10303-21/28): a faithful, programmable model of the schemas and
exchange structures, with clause-cited diagnostics, a schema-aware evaluator, every
normative interchange format, and one Rust core shipped across every language.

It exists to be the semantic trust layer under EXPRESS and STEP tooling — the
deterministic, embeddable foundation for standards editors, PLM pipelines, BIM
tooling, digital product passports and AI-assisted engineering.

## What is covered today

- **ISO 10303-11** — full EXPRESS parsing, static checks with clause citations,
  expression type checking, dialect awareness (1994 / 2004), the evaluator for
  clauses 12–16, SHTOLO Annex G longform flattening and MIM mappings.
- **ISO 10303-21** — the exchange structure reader, writer and validator, edition-3
  structures, semantic typing and population-scale rule evaluation, with deterministic
  receipts.
- **ISO 10303-28** — the default clause 7 binding, clause 9 instance XML, the
  document envelope and the clause 8/10 configured binding.
- **Interop exports** — JSON Schema 2020-12, OWL 2 Turtle, UML/XMI, EXPRESS-G SVG
  and XSD.
- **One core, every language** — the Rust crate, Ruby gem with the CLI, LSP
  server and stdio MCP server, Python wheels, TypeScript/wasm and a stable C
  ABI, plus SARIF output with a GitHub Action and deterministic validation
  receipts.

## Where to start

- [Use cases](/use-cases/) — who Expressir is for and the jobs it does.
- [Why Expressir](/why/) — the positioning and how it relates to other tools.
- [SDKs and install](/sdk/) — every surface with real install snippets.
- [Standards and conformance](/standards/) — what is covered and how it is proven.
- [Docs](/guide/) — getting started, architecture and the Part 21 guide.
- [Playground](/playground/) — the engine running in your browser.
- [Browser validator](/validate/) — check schemas and Part 21 populations offline, with deterministic receipts.
- [MCP server](/mcp/) — `expressir mcp`, the 21-tool stdio server for agent hosts.

## The name and logo

### The name

*Expressir* is built on **EXPRESS**, the ISO 10303-11 information modelling
language. One engine, every language: the same core is published as a Rust
crate, a Ruby gem, Python wheels, TypeScript/wasm, and a stable C ABI.

### The logo

The mark is an **expression tree of cubes** in the isometric wireframe style
of the [LutaML](https://www.lutaml.org) family: a teal root cube — the single
engine — branches down to four tinted cubes for the runtimes (blue, coral,
light teal, light blue). The wordmark is two-tone navy and blue.

<div class="logo-showcase">
  <div class="logo-card light">
    <span class="logo-card-label">Light</span>
    <img src="/expressir-logo_logo-full-light.svg" alt="Expressir wordmark and mark on a light background" loading="lazy" />
  </div>
  <div class="logo-card dark">
    <span class="logo-card-label">Dark</span>
    <img src="/expressir-logo_logo-full-dark.svg" alt="Expressir wordmark and mark on a dark background" loading="lazy" />
  </div>
</div>

<ul class="cube-legend">
  <li><span class="cube-swatch" style="background:#66c4ab"></span><span><strong>Teal</strong> — the engine, <span class="nowrap">expressir-rs</span></span></li>
  <li><span class="cube-swatch" style="background:#5b9cd4"></span><span><strong>Blue</strong> — TypeScript / wasm</span></li>
  <li><span class="cube-swatch" style="background:#e48d67"></span><span><strong>Coral</strong> — the Ruby gem</span></li>
  <li><span class="cube-swatch" style="background:#a4d9cc"></span><span><strong>Light teal</strong> — the Java parser</span></li>
  <li><span class="cube-swatch" style="background:#bcd6f0"></span><span><strong>Light blue</strong> — Python · C ABI</span></li>
</ul>

## The ecosystem

- [expressir](https://github.com/expressir/expressir) — the Ruby gem
- [expressir-rs](https://github.com/expressir/expressir-rs) — the Rust core
- [expressir-py](https://github.com/expressir/expressir-py) — Python (ctypes over the C ABI)
- [expressir-ts](https://github.com/expressir/expressir-ts) — TypeScript / wasm
- [expressir-java](https://github.com/expressir/expressir-java) — the Java parser
- [expressir-grammar](https://github.com/expressir/expressir-grammar) — the EXPRESS grammar as a parsanol grammar

## Get involved

Everything is developed in the open at
[github.com/expressir](https://github.com/expressir). Issues and pull requests
are welcome on each repository.
