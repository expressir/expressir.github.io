---
layout: ../../layouts/BlogPost.astro
title: "Expressir 2.5.57 release notes"
description: "Expressir 2.5.57 improves EXPRESS-G diagram readability: DIM 0.2 symbols grow with their incident ports, layer spacing follows edge labels, and schema interface labels anchor at their source; mirrored in expressir-rs v2.5.39."
authors:
  - Ribose
date: 2027-01-02
---

Expressir **2.5.57** is released on 2027-01-02 in the 12-gem train (the
source gem plus prebuilt platform gems for Ruby 3.2 through 4.1 on Linux,
macOS and Windows).

## What changed in 2.5.57

### EXPRESS-G DIM 0.2 readability

The EXPRESS-G DIM 0.2 emitter now gives each symbol enough height for every
relationship port attached to it, instead of squeezing all attribute and
relationship labels into a minimum-height box:

- **Symbol height follows port rows.** A symbol grows in 20-unit rows for
  each incident relationship line; shared-trunk `ONEOF`/`AND` branch edges
  count once toward the trunk.
- **Layer spacing follows edge labels.** Layered layout spacing widens to
  clear the widest relationship label and the routed edge count, with a
  200-unit cap so pages stay bounded.
- **Schema interface labels anchor at their source.** `USE FROM` and
  `REFERENCE FROM` names use source placement above or below the interface
  line instead of fractional positions, keeping labels aligned with their
  connectors.

The same rules are mirrored byte-for-byte in the Rust core
(expressir-rs v2.5.39), so the Ruby gem, Python package, TypeScript/wasm
package and Rust crate emit identical DIM 0.2 documents.

### Renderer layout improvements

etassia-native 0.3.7 spreads relationship ports evenly across tall entity
sides and assigns parallel routes between layers to distinct orthogonal
channels, removing collapsed shared-midpoint strokes. EXPRESS-G SVG
rendering uses an external etassia engine; use etassia-native 0.3.7 or newer
to pick up these layout passes.

There are no API changes in this patch; all 2.5.56 features remain current.

## Upgrade

```shell
gem install expressir -v 2.5.57
```

Pin the GitHub Action to the matching release tag:

```yaml
- uses: expressir/expressir@v2.5.57
  with:
    paths: schemas/**/*.exp
    dialect: '2004'
    format: sarif
    output: expressir.sarif
```

See the [2.5.57 release](https://github.com/expressir/expressir/releases/tag/v2.5.57),
the [gem on RubyGems](https://rubygems.org/gems/expressir/versions/2.5.57)
and the [v2.5.56…v2.5.57 changelog](https://github.com/expressir/expressir/compare/v2.5.56...v2.5.57)
for every merged change. The current runtime matrix and release versions
are on the [Standards page](/standards/), and the command surfaces are
documented in the [SDK guide](/sdk/).
