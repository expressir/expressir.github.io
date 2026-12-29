---
layout: ../../layouts/Guide.astro
description: "ISO 10303-21 exchange structures: parsed by a compiled PARG grammar and pinned to the annex corpus."
---

# ISO 10303-21 populations

The exchange structure (header, anchor, reference, and data sections) is parsed
by a compiled PARG grammar, not hand-rolled code: `assets/p21/iso-10303-21.parg`
in [expressir-rs](https://github.com/expressir/expressir-rs) compiles to a
checksummed artifact whose trees are pinned to the ruby grammar byte-for-byte
on the ISO 10303-21 annex corpus.

## What you get

```python
inventory = expressir.parse_population(open("model.p21").read())
# {"file_schemas": [...], "records": [{"id": 1, "keyword": "E", ...}],
#  "anchors": [["POINT_1", "#1"]], "references": [...]}

verdict = expressir.validate_population(["E", "POINT"], source)
# {"valid": true, "errors": []}
```

## The parity gate

The rust suite replays the ruby DSL grammar's trees on the annex corpus
(annexes E, H, I, J) — a grammar change that drifts from the ruby behavior
fails the build. The embedded accept/reject tests run at artifact compile time,
so a grammar that cannot parse its own contract never seals.
