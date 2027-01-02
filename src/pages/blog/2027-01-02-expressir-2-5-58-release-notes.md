---
layout: ../../layouts/BlogPost.astro
title: "Expressir 2.5.58 release notes"
description: "Expressir 2.5.58 is a compatibility patch for lutaml 0.12.87: frozen shared walk-seed using-default marks are copied before writing, keeping parsing and commands working across all 12 platform gems."
authors:
  - Ribose
date: 2027-01-02
---

Expressir **2.5.58** is released on 2027-01-02 as a compatibility patch
in the 12-gem train (the source gem plus prebuilt platform gems for Ruby
3.2 through 4.1 on Linux, macOS and Windows).

## What changed in 2.5.58

### lutaml 0.12.87 compatibility

lutaml 0.12.87 shares one frozen walk-seed using-default mark table per
class and register and expects writers to copy it before recording a mark.
Expressir's bitmask-aware `using_default_for` and `value_set_for` overrides
still mutated that hash in place, raising `FrozenError: can't modify frozen
Hash` while hydrating defaults and breaking parsing, commands and hydration
on fresh installs.

Expressir 2.5.58 copies frozen mark hashes before writing, matching
lutaml's new contract while keeping the sparse Integer bitmask and Hash
states for hydrated and constructed nodes. The workaround for lutaml
0.12.84+ hydrate-only serialization rules remains active because
`Lutaml::Native.emit_fusible_plan?` is not present in 0.12.87.

There are no API or feature changes in this patch; all 2.5.57 features
remain current.

## Upgrade

```shell
gem install expressir -v 2.5.58
```

Pin the GitHub Action to the matching release tag:

```yaml
- uses: expressir/expressir@v2.5.58
  with:
    paths: schemas/**/*.exp
    dialect: '2004'
    format: sarif
    output: expressir.sarif
```

See the [2.5.58 release](https://github.com/expressir/expressir/releases/tag/v2.5.58),
the [gem on RubyGems](https://rubygems.org/gems/expressir/versions/2.5.58)
and the [v2.5.57…v2.5.58 changelog](https://github.com/expressir/expressir/compare/v2.5.57...v2.5.58)
for every merged change. The current runtime matrix and release versions
are on the [Standards page](/standards/), and the command surfaces are
documented in the [SDK guide](/sdk/).
