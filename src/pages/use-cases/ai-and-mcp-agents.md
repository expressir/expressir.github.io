---
layout: ../../layouts/UseCase.astro
title: "AI and MCP agents"
description: "Deterministic, clause-cited schema and instance validation for AI agents and agent tools: a shipped stdio MCP server with 21 tools, JSON Schema and OWL grounding, and offline wasm execution."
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

- **A shipped MCP server.** `expressir mcp` (expressir 2.5.55) starts a Model
  Context Protocol server over stdio with 21 deterministic, schema-grounded
  tools — `parse_schema`, `check`, `format`, `validate_population`,
  `validate_population_semantic`, `type_population`, `xref`, `compare`, `patch`,
  `interop`, `evaluate`, `p28`, `remarks`, `session`, `schema_inventory`,
  `coverage`, `concat_schema`, `flatten_schema`, `lsp_symbols`,
  `lsp_inventory` and `lsp_rename_edits`. It speaks newline-delimited JSON-RPC
  2.0 (`2025-03-26`), writes only protocol messages to stdout, and makes no
  network access. The [MCP server page](/mcp/) lists every tool by domain and
  walks through an agent workflow.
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

## Set up the MCP server

Install the Ruby gem, then point any MCP client at the stdio command:

```sh
gem install expressir
```

```json
{
  "mcpServers": {
    "expressir": {
      "command": "expressir",
      "args": ["mcp"]
    }
  }
}
```

The server implements `initialize`, `ping`, `tools/list` and `tools/call`.
Every tool returns a JSON object as the text of its single content block; tool
input and engine failures return `isError: true` with the message. Tool
highlights:

- **Clause-cited `check`** — the semantic checker (eeng check-p11 notes,
  expression type checks and 1994/2004 dialect diagnostics); every finding
  carries a stable id, severity and ISO 10303-11 clause.
- **`evaluate`** — expressions, builtin calls, schema functions, WHERE-rule
  checks and population checks.
- **`validate_population` / `validate_population_semantic` / `type_population`**
  — clause 12 exchange-structure validation, WHERE/UNIQUE/global rules, and
  9.2.5 instance typing.
- **`interop` and `p28`** — JSON Schema, OWL, XSD, EXPRESS-G SVG and XMI
  renderings; ISO 10303-28 XSD derivation, uos emit/parse and document parse.
- **`session`** — incremental edit sessions (`new`, `apply_edit`, `wire`,
  `close`, `list`), plus stateless `edit`.
- **`compare` / `patch`, `remarks`, `schema_inventory`, `coverage`,
  `concat_schema`, `flatten_schema`** — diff and change classification, remark
  scanning, inventories and longform flattening.
- **`lsp_symbols` / `lsp_inventory` / `lsp_rename_edits`** — the LSP document
  engines for editors and schema browsers.

The server runs locally over stdio in the Ruby gem; it is not a hosted service
and never opens a network connection. Tools use the native `expressir-core`
extension when it is available and fall back to the Ruby engine otherwise.

## Roadmap

<div class="roadmap-list">
  <div class="roadmap-item">
    <strong>Hosted validation</strong>
    <span class="roadmap-desc">A managed endpoint for the same deterministic checks, for teams that cannot ship a local runtime.</span>
    <span class="tag tag-coral">Roadmap</span>
  </div>
</div>

Hosted validation — a managed endpoint — is the only item still on the
roadmap. The MCP server ships in expressir 2.5.55 and everything in the
section above runs today through the CLI, the libraries, the MCP server, the
browser playground and the [browser validator](/validate/), which runs the same
wasm engine client-side.

## Proof and receipts

- **21** MCP tools over stdio (expressir 2.5.55), backed by the same engine and
  wire JSON as the CLI and the bindings.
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
- [MCP server page](/mcp/) and [MCP server card](/sdk/#mcp) — `expressir mcp`, 21 stdio tools, config and workflow
- [TypeScript/wasm runtime](/sdk/#typescript) and [Python runtime](/sdk/#python)
- [Try the playground](/playground/) — the wasm engine in your browser
- [Browser validator](/validate/) — check schemas and Part 21 populations offline, with deterministic receipts
