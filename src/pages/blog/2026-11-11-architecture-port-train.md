---
layout: ../../layouts/BlogPost.astro
title: "The architecture port train: one core, every tier"
description: "Part 21 ships as a compiled PARG artifact; the stable C ABI lands and the Python and TypeScript/wasm runtimes open over it; the no-native lane becomes a supported configuration."
authors:
  - Ribose
date: 2026-11-11
---

# The architecture port train: one core, every tier

- P21 ships as a compiled PARG artifact — the ISO 10303-21 annex corpus parses byte-identically on the ruby and rust lanes (6/6).
- The stable C ABI (the `expr_*` family) lands in expressir-rs; python and TypeScript/wasm runtimes open over it.
- The no-native lane becomes a supported configuration: the suite runs on both lanes in CI (lane-parity), the contract matrix pins every wire shape with checksums, and a daily date-seeded differential fuzz compares the lanes byte-for-byte.
- New repos: `expressir-py` (ctypes over the C ABI), `expressir-ts` (the vendored wasm runtime), and this site.
