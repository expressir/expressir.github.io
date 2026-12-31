---
layout: ../../layouts/UseCase.astro
title: "Schema CI and governance"
description: "Put EXPRESS schema changes through the same gates as code: semantic checks, breaking-change classification, semantic compare and patch, and minimal-diff formatting."
eyebrow: "Use case · Schema CI & governance"
audience: "Standards editors, schema maintainers, and PLM governance teams"
related: ["step-plm-interchange", "developer-tools-and-lsp"]
---

## Who it's for

Standards editors and schema maintainers who keep large EXPRESS schemas — an AP, a
resource schema, a project vocabulary — in version control, and PLM governance
teams that want schema changes reviewed, checked and classified the way code is.

## The problem

A schema diff is not a text diff. Reviewers have to answer semantic questions:
does this change break a subtype or interface contract? Is it additive or breaking
across the subtype graph? Did a reformat move a remark or rewrite the whole file?
Does the schema still parse under the edition it targets, and do the checks that
eengine enforced still pass? Existing toolchains answer these in one language with
their own conventions, and the answers are hard to run in CI.

## What Expressir does

- **PR checks that exit non-zero.** `expressir validate load` parses every schema
  and checks its version string. `expressir validate check` runs the eeng
  check-p11 semantic checks (and the conformance-derived expression and dialect
  checks); it exits 1 when any error-severity note fires. `expressir validate ascii`
  enforces 7-bit ASCII outside remarks and suggests replacements. Every checker
  note carries a stable id, a severity, and the ISO 10303-11 clause it enforces.
- **SARIF 2.1.0 and a composite GitHub Action.** `expressir validate check
  --format sarif --output expressir.sarif schemas/` emits deterministic SARIF
  2.1.0 (`--format text | json | sarif`) with stable rule ids, clause citations,
  `properties.clause` and 1-based line/column regions — sorted results and rules,
  byte-identical for the same inputs. The repository-root composite `action.yml`
  installs the gem, runs the check, writes the report, appends a job summary and
  emits workflow annotations as a fallback when code scanning is unavailable.
- **Clause-cited validation receipts.** `expressir receipt --no-timestamp
  schema.exp` writes a canonical JSON receipt recording what was validated, the
  engine and grammar digests, each finding's ISO 10303-11 clause, and the
  SHA-256 digest and byte count of every input file. `--sign private.pem` adds an
  Ed25519 signature; `expressir verify-receipt receipt.json` re-checks the
  `receipt_digest`, file hashes and findings offline, and
  `--verify-signature --key public.pem` requires and verifies the signature.
  Receipts are byte-identical for the same inputs with `--no-timestamp`. The
  [browser validator](/validate/) runs the same wasm engine client-side —
  schema checker findings, Part 21 validation and typing, and a deterministic
  canonical JSON receipt with SHA-256 content digests that can be generated,
  downloaded and re-verified offline; Ed25519 signing stays in the CLI.
- **Semantic compare and patch.** `expressir compare BASE REVISED` emits the
  `schema.changes` interchange report and can derive a `PATCH_SCHEMA` from the same
  diff; `expressir patch BASE PATCH` applies it. Modified declarations carry a
  breaking-vs-additive classification computed through the subtype graph under the
  ISO 10303-11 Annex K deprecation policy. `expressir compare-arm-mim` compares
  ARM/MIM pairs, and `expressir changes validate` checks EXPRESS Changes files.
- **Minimal-change formatting.** `expressir format` rewrites a schema with
  consistent indentation and spacing while keeping every remark in its original
  position — round-trip formatting is stable. `--profile elf` selects the ELF
  pretty-print profile. `expressir clean` strips remarks, `expressir fix` repairs
  self-schema-qualified references, and `expressir cleanup-parens` minimizes
  redundant parentheses in WHERE rules.
- **Dialect audits.** Pass `--dialect 1994` or `--dialect 2004` to
  `expressir validate check`. 2004-only constructs (`EXTENSIBLE`, `BASED_ON`,
  `GENERIC_ENTITY`, `SUBTYPE_CONSTRAINT`) are reported as errors when targeting
  1994; the deprecated inline subtype-constraint syntax is reported as a warning
  when targeting 2004; a schema mixing the two is flagged.
- **A conformance corpus behind the gates.** Every Annex G rule has a live worked
  example; the Part 21 annex corpus (annexes E, H, I, J) is parsed byte-identically
  on every lane; the built-in function matrix is mutation-tested against ISO
  10303-11 Annex B; and a cross-implementation scoreboard tracks medians per
  command against a baseline gate.
- **Workspace inventory.** `expressir doctor DIR` assesses a workspace for
  readiness and can emit a starter manifest; `expressir manifest create`,
  `resolve`, and `validate --check-references` keep schema collections
  reproducible; `expressir coverage` reports documentation coverage per entity.

A pull-request gate assembled from the CLI:

```sh
expressir validate load schemas/*.exp
expressir validate check schemas/ --manifest schemas.yml --dialect 2004 --format sarif --output expressir.sarif
expressir validate ascii schemas/ --recursive
expressir compare schema-v1.exp schema-v2.exp -o changes.xml --patch patch.exp
expressir format schema.exp > schema.formatted.exp
expressir receipt --no-timestamp --dialect 10303-11:2004 --sign private.pem -o receipt.json schemas/*.exp
expressir verify-receipt --verify-signature --key public.pem receipt.json
```

The same check as a composite GitHub Action:

```yaml
permissions:
  contents: read
  security-events: write

steps:
  - uses: actions/checkout@v4

  - uses: ruby/setup-ruby@v1
    with:
      ruby-version: '3.3'

  - uses: expressir/expressir@v2.5.50
    with:
      paths: schemas/**/*.exp
      dialect: '2004'
      format: sarif
      output: expressir.sarif

  - uses: github/codeql-action/upload-sarif@v3
    if: always()
    with:
      sarif_file: expressir.sarif
```

The action inputs are `paths`, `dialect`, `format`, `output`, `version` (the gem
version) and `fail-on-error`; outputs are `sarif` and `report`. For EXPRESS-file
receipts, `receipt` exits 0 once the receipt is written even when findings
include errors — gate on `verify-receipt` or `summary.ok`; a YAML workspace
manifest routes to the unified workspace receipt and exits 1 on errors.

## Roadmap

<div class="roadmap-list">
  <div class="roadmap-item">
    <strong>Hosted validation</strong>
    <span class="roadmap-desc">A managed CI service running the same deterministic checks and receipts for repositories that cannot install a runtime.</span>
    <span class="tag tag-coral">Roadmap</span>
  </div>
</div>

Hosted validation (a managed CI service) is the only roadmap item; the
commands, SARIF output, GitHub Action, receipts, the `expressir mcp` server and
the client-side [browser validator](/validate/) ship today.

## Proof and receipts

- **6/6** Part 21 annex fixtures produce byte-identical trees on the compiled PARG
  grammar and the Ruby grammar.
- SARIF output is deterministic: sorted results and rules produce byte-identical
  reports for the same inputs; with `--no-timestamp`, receipts are byte-identical
  and verify offline (digest, file hashes, re-run findings, optional signature).
- The eengine comparison XML import and the `schema.changes` emission round-trip
  through the importer.
- The evaluation corpus for typed expressions runs with zero notes across the
  261-fixture slice.
- **~3.6 s CPU** for the 136-file SRL parse/normalize/extract pipeline; **0.26 s**
  for an incremental edit plus wire output; **55.8×** faster remark attachment
  (541 ms → 9.7 ms).
- A schema formatted by Expressir reparses to the same model and formats identically
  on the second pass.

## Related SDKs

- [Ruby gem and CLI](/sdk/#ruby) — `expressir`, `expressir-lsp`
- [GitHub Action & SARIF](/sdk/#ci) and [validation receipts](/sdk/#receipts)
- [Browser validator](/validate/) and [MCP server](/mcp/)
- [Rust crate](/sdk/#rust) and [C ABI](/sdk/#c-abi)
- [Command-line reference](/guide/) and the
  [toolchain mapping](https://github.com/expressir/expressir/blob/main/docs/_guides/compat/toolchain.adoc)
