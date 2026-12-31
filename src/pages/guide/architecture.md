---
layout: ../../layouts/Guide.astro
description: "One core, many tiers: the six operations and the wire contracts of the Expressir engine."
---

# Architecture

## One core, many tiers

The engine lives in [expressir-rs](https://github.com/expressir/expressir-rs)
(Rust, on [parsanol](https://github.com/parsanol)). Every other language rides
it over a wire contract — nobody reimplements EXPRESS.

## The six operations

| Operation | In | Out |
| --- | --- | --- |
| parse schema | EXPRESS text | model-hash wire JSON |
| attach remarks | wire + source | wire with the remark store filled |
| format | wire | EXPRESS text |
| check | wire (+ optional dialect) | findings JSON array |
| parse population | ISO 10303-21 text | structural inventory JSON |
| validate population | entity inventory + population | verdict JSON |

## Wire contracts

- **C ABI** — the `expr_*` family: JSON in, JSON out, NULL on failure with a
  thread-local `expr_last_error()`, and `expr_string_free` for every returned
  string.
- **wasm** — the same six operations plus the wider 2.5.x surface (LSP
  inventory, XSD, JSON Schema and OWL/Turtle export, remark scanning, semantic
  population typing and validation) behind wasm-bindgen, vendored into
  [expressir-ts](https://github.com/expressir/expressir-ts) and the site
  [playground](/playground/), with the pin recorded in `BUILT_FROM`.
- **PARG artifacts** — grammars ship as checksummed `parsanol-tree/v2`
  envelopes; artifacts declaring the shape parse identically forever.
