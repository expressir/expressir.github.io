---
layout: ../../layouts/BlogPost.astro
title: "The architecture port train: one core, every tier"
description: "Part 21 ships as a compiled PARG artifact; the stable C ABI lands and the Python and TypeScript/wasm runtimes open over it; the no-native lane becomes a supported configuration."
authors:
  - Ribose
date: 2026-11-11
---

A single-engine design is only as good as the seams between its tiers. Over
the last weeks Expressir crossed three of those seams at once: the
ISO 10303-21 side became a compiled grammar artifact like the EXPRESS side,
the C ABI settled into a stable contract, and the Python and TypeScript
runtimes opened over it. This is what changed and why it matters for anyone
building on the engine.

## Part 21 as a compiled grammar

The ISO 10303-21 exchange structure — the file header, the anchor,
reference and data sections of a STEP `.p21` file — used to be handled by
hand-written parsing code. That is exactly the kind of code that drifts:
each tier ends up with its own understanding of where a comment goes, how a
multi-line string is assembled, which escapes are legal.

The port train moved Part 21 onto the same footing as EXPRESS: a full
compiled PARG grammar, `assets/p21/iso-10303-21.parg` in expressir-rs,
compiled to a checksummed `parsanol-tree/v2` artifact. The artifact is the
only parsing input, and the parity gate is exacting — the Rust suite replays
the Ruby DSL grammar's trees on the ISO 10303-21 annex corpus (annexes E,
H, I, J) and fails on any drift. The result is a **6/6 byte-identical**
match on the annex corpus: the compiled grammar and the Ruby grammar produce
the same trees for every annex fixture.

The embedded accept/reject tests run at artifact compile time. A grammar
that cannot parse its own contract never seals. What that buys a user is
simple: the Part 21 inventory and validation operations now return the same
answer on every lane, not "the same answer most of the time".

## The stable C ABI: one doorway for every native runtime

The second event in the train is the C ABI — the `expr_*` family in
expressir-rs. Its contract is deliberately small and boring: JSON in, JSON
out, `NULL` on failure with a thread-local `expr_last_error()`, and
`expr_string_free` for every returned string. That is the whole surface.

Boring is the point. With a stable JSON-in/JSON-out C interface, a new
runtime does not need to know anything about the Rust internals, the parser
internals or the model representation. It calls `expr_parse_schema`, gets
the model-hash wire back, and passes that wire to `expr_attach_remarks`,
`expr_format` or `expr_check`. The wire is the same one the Ruby tier
consumes and the same one the wasm runtime returns.

The C ABI is what lets the Python runtime exist as more than a ctypes
wrapper: the wheels ship the ABI, and the same entry points back the PyO3
module. And because the ABI is JSON at the boundary, the wire contract can
be pinned with checksums — it is a data contract, not an implementation
detail.

## The no-native lane becomes a supported configuration

The third change is the one that is easiest to miss and hardest to get
right: the tier that has no native extension available at all.

Expressir's Ruby gem has always had a pure-Ruby parsing lane. With the
native Rust core becoming the default, the obvious temptation is to say the
fallback is best-effort. The port train does the opposite: the no-native
lane becomes a **supported configuration**. Concretely:

- the suite runs on both lanes in CI (lane-parity), so a behaviour difference
  between the native core and the pure-Ruby lane fails the build, not a user;
- the contract matrix pins every wire shape with checksums, so the two lanes
  cannot silently disagree about the model-hash JSON;
- a daily, date-seeded differential fuzz compares the lanes byte-for-byte on
  the code paths that produce the wire.

That means the same schema parses to the same model whether the native
extension is installed or not — which is the property the whole multi-tier
design depends on.

## New repositories in the organisation

The train also opened the doors of two new repositories:

- **expressir-py** — the Python runtime: ctypes over the C ABI, with a PyO3
  wheel built over the same `expr_*` entry points, and prebuilt wheels.
- **expressir-ts** — the TypeScript/wasm runtime: the expressir-rs core
  compiled to wasm and vendored into the package, for browsers and Node.
  The build pin is recorded in `BUILT_FROM`.

And the website you are reading — expressir.org — joined them as the
project's home for the guides, the playground and this blog.

## Why it matters

Before this train, the multi-language story was a set of intentions. After
it, the pieces are structural:

- the grammar is a single artifact shared by every lane, so parsing
  behaviour cannot drift;
- the C ABI is a stable, documented seam, so a runtime is a thin shell over
  a shared contract;
- the wire is pinned by checksums, so the model is the same data everywhere;
- the no-native lane is tested in CI, so "works without the extension" is a
  guarantee rather than a hope.

Together they make the promise of Expressir concrete — one EXPRESS engine,
every language. The engine is in
[expressir-rs](https://github.com/expressir/expressir-rs); the runtimes are
[expressir](https://github.com/expressir/expressir) (Ruby),
[expressir-py](https://github.com/expressir/expressir-py) and
[expressir-ts](https://github.com/expressir/expressir-ts). The guides for
the six operations and the wire contracts are at
[expressir.org/guide/architecture](https://www.expressir.org/guide/architecture/),
and the Part 21 parity gate is described in
[expressir.org/guide/part21](https://www.expressir.org/guide/part21/).
