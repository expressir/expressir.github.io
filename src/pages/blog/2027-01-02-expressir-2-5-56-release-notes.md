---
layout: ../../layouts/BlogPost.astro
title: "Expressir 2.5.56 release notes"
description: "Expressir 2.5.56 is a compatibility patch for lutaml 0.12.85: hydrate-only attributes stay out of serialized output while the native KV emitter's serialize: false handling remains unpatched upstream, across all 12 platform gems."
authors:
  - Ribose
date: 2027-01-02
---

Expressir **2.5.56** is released on 2027-01-02 as a compatibility patch
in the 12-gem train (the source gem plus prebuilt platform gems for Ruby
3.2 through 4.1 on Linux, macOS and Windows).

## What changed in 2.5.56

### lutaml 0.12.85 compatibility

lutaml 0.12.85 still ships the native key-value emitter regression from
0.12.84: attributes declared with `serialize: false` are evaluated and
emitted by the native KV lanes, so hydrate-only fields such as `source`,
`source_offset` and `source_length` can leak into `to_hash`, `to_json`
and `to_yaml`.

Expressir 2.5.55 pinned its workaround to lutaml 0.12.84 exactly. 2.5.56
widens the gate to lutaml 0.12.84 and later, keeping plans that contain
hydrate-only rules on the Ruby emission lane until a lutaml release
carries the upstream fix. The workaround disables itself automatically
when the fixed upstream predicate `Lutaml::Native.emit_fusible_plan?` is
present. Non-main Ractors keep bypassing the check.

There are no API or feature changes in this patch; all 2.5.55 features
remain current.

## Upgrade

```shell
gem install expressir -v 2.5.56
```

Pin the GitHub Action to the matching release tag:

```yaml
- uses: expressir/expressir@v2.5.56
  with:
    paths: schemas/**/*.exp
    dialect: '2004'
    format: sarif
    output: expressir.sarif
```

See the [2.5.56 release](https://github.com/expressir/expressir/releases/tag/v2.5.56),
the [gem on RubyGems](https://rubygems.org/gems/expressir/versions/2.5.56)
and the [v2.5.55…v2.5.56 changelog](https://github.com/expressir/expressir/compare/v2.5.55...v2.5.56)
for every merged change. The current runtime matrix and release versions
are on the [Standards page](/standards/), and the command surfaces are
documented in the [SDK guide](/sdk/).
