---
layout: ../../layouts/UseCase.astro
title: "AI and MCP agents"
description: "Deterministic, clause-cited schema and instance validation for AI agents and agent tools: JSON Schema and OWL grounding, offline wasm execution, and an MCP server on the roadmap."
eyebrow: "Use case · AI & MCP agents"
audience: "AI platform teams, agent-tool authors, and engineering automation groups"
related: ["developer-tools-and-lsp", "schema-ci-and-governance"]
---

## Who it's for

Teams building coding agents, CAD and PLM copilots, and engineering automation that
has to read, edit, check or validate EXPRESS schemas and STEP data. You need a
deterministic tool an agent can call — not a model's guess about what the schema
means.

## The problem

Agent-to-CAD integration is converging on the
[Model Context Protocol](https://modelcontextprotocol.io/) (MCP): vendors are
shipping MCP servers, and the ecosystem already has many CAD MCP servers — but none
of them offer standards-grade EXPRESS and STEP schema semantics. At the same time,
recent research on agentic engineering calls for schema-grounded agents and a
deterministic validation layer underneath LLM workflows.

Without that layer, LLM-authored changes to a schema or a `.p21` file fail in ways
that are hard to see: a plausible-looking edit breaks a WHERE rule or subtype
constraint, a tool call invents an attribute name, and the check comes back in a
different language or a different answer depending on where it ran.

## What Expressir does today

Expressir is the deterministic semantic layer under the agent: a Rust core that
parses, checks, evaluates and validates EXPRESS (ISO 10303-11) and STEP
(ISO 10303-21/28), available locally in Python, TypeScript/wasm, Ruby and Rust.

- **Clause-cited diagnostics.** `expressir validate check` — and the Python
  `expressir.check()` and TypeScript `check()` APIs — run static semantic checks
  where every note carries a stable id, a severity, and the ISO 10303-11 clause it
  enforces. Dialect-aware: target `1994` or `2004` with `--dialect`.
- **Schema-aware evaluation.** The evaluator executes EXPRESS expressions (clause
  12), functions and procedures (clause 13), the built-in functions and procedures
  of clauses 14–16, and evaluates entity WHERE rules over Part 21 populations.
- **Grounding exports.** `expressir export-json-schema` renders a schema as JSON
  Schema 2020-12; `expressir export-owl` renders OWL 2 Turtle. Both give an agent a
  machine-readable contract for the schema it is editing.
- **Offline and local.** The TypeScript package (`@expressir/expressir`) is the
  engine compiled to wasm for Node and the browser; the Python package
  (`expressir`) talks to the same core in-process. No network round-trip is
  required for a tool call.
- **One answer everywhere.** Ruby, Rust, Python, TypeScript/wasm and the C ABI
  (59 C ABI entry points) share the same engine and the same model-hash wire JSON,
  so a check result is the same whichever runtime the agent runs in.

A first tool call in Python:

```python
import expressir

source = open("schema.exp").read()
wire = expressir.parse_schema(source)

# Findings carry a stable id and the ISO 10303-11 clause they enforce.
findings = expressir.check(wire, "2004")

# Ground the schema for an agent: JSON Schema 2020-12 and OWL 2 Turtle.
schema = wire["schemas"][0]
contract = expressir.json_schema(schema)
ontology = expressir.owl(schema)
```

The same operations over the CLI:

```sh
expressir validate check schema.exp --dialect 2004 --json
expressir export-json-schema schema.exp -o schema.json
expressir export-owl schema.exp -o schema.ttl
```

## Roadmap

<div class="roadmap-list">
  <div class="roadmap-item">
    <strong>MCP server</strong>
    <span class="roadmap-desc">A Model Context Protocol server exposing Expressir's parse, check, evaluate, export and validate operations as agent tools.</span>
    <span class="tag tag-coral">Roadmap</span>
  </div>
  <div class="roadmap-item">
    <strong>Hosted validation</strong>
    <span class="roadmap-desc">A managed endpoint for the same deterministic checks, for teams that cannot ship a local runtime.</span>
    <span class="tag tag-coral">Roadmap</span>
  </div>
</div>

The MCP server is **not shipped**. Everything in the section above runs today
through the CLI, the libraries and the browser playground.

## Proof and receipts

- **0.26 s** incremental edit + wire against **~3.6 s** for a full 136-file SRL
  parse/normalize/extract pipeline (2026-12-31 receipt).
- **55.8×** faster remark attachment: 541 ms → 9.7 ms.
- **3.7× smaller** arena memory for the same work.
- **59** C ABI entry points behind one Rust core; wasm and PyO3 bindings over the
  same operations.
- The built-in coverage matrix is mutation-tested against ISO 10303-11 clauses
  14–16; the Part 21 annex corpus parses byte-identically on every lane.

## Related SDKs

- [SDKs and install](/sdk/) — CLI, Ruby, Rust, Python, TypeScript/wasm, LSP, C ABI
- [TypeScript/wasm runtime](/sdk/#typescript) and [Python runtime](/sdk/#python)
- [Try the playground](/playground/) — the wasm engine in your browser
