---
layout: ../../layouts/BlogPost.astro
title: "Expressir moves to its own organization and website"
description: "The expressir GitHub organization, the new expressir.org website and logo, and the current releases across every runtime."
authors:
  - Ribose
date: 2026-12-29
---

# Expressir moves to its own organization and website

Expressir now lives in its own GitHub organization — [github.com/expressir](https://github.com/expressir)
— with its own website at [www.expressir.org](https://www.expressir.org), built on the
same Astro stack as [lutaml.org](https://www.lutaml.org).

## The repositories

| repo | runtime | package |
| --- | --- | --- |
| [expressir-rs](https://github.com/expressir/expressir-rs) | Rust core (on parsanol) | crate `expressir` |
| [expressir](https://github.com/expressir/expressir) | Ruby gem | gem `expressir` |
| [expressir-py](https://github.com/expressir/expressir-py) | Python (ctypes over the C ABI) | PyPI `expressir` |
| [expressir-ts](https://github.com/expressir/expressir-ts) | TypeScript / wasm | npm `@expressir/expressir` |
| [expressir-java](https://github.com/expressir/expressir-java) | Java parser | — |
| [expressir-grammar](https://github.com/expressir/expressir-grammar) | The EXPRESS grammar as a parsanol grammar | — |
| [expressir.github.io](https://github.com/expressir/expressir.github.io) | This website | — |

## Current releases

- **expressir 2.5.39** — the Ruby gem, with 12 prebuilt platform gems for Ruby 3.2–4.1 (including Windows).
- **expressir-rs 2.5.23** — the Rust crate; the engine pin is v0.1.87.
- **expressir-py / expressir-ts** — Python wheels and the `@expressir/expressir` npm package.

## The logo

The Expressir mark is an expression tree of cubes: a teal root cube — the single engine —
branching to four tinted cubes for the runtimes, drawn in the same isometric wireframe
style as the LutaML logo. The wordmark is two-tone navy and blue.

## What's next

- An incremental parsing session in the engine (expressir-rs#254): edit-driven re-parse whose wire output is identical to a full parse.
- The roadmap tracker is [expressir#968](https://github.com/expressir/expressir/issues/968).
