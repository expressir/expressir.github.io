---
layout: ../layouts/Markdown.astro
title: "About Expressir"
description: "About Expressir: the name, logo, mission, ecosystem and how to get involved."
eyebrow: "About"
---

# About Expressir

## The mission

**Expressir** is the open compiler-infrastructure layer for ISO 10303
information models: a faithful, programmable model of EXPRESS (ISO 10303-11)
and ISO 10303-21, with one Rust core shipped across every language.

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
