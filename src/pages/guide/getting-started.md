---
layout: ../../layouts/Guide.astro
description: "Install and run Expressir from Ruby, Python, TypeScript/wasm, Rust, or the C ABI."
---

# Getting started

## Ruby

```ruby
require "expressir"
tree = Expressir::Express::Parser.from_file("schema.exp")
puts Expressir::Express::Formatter.format(tree)
```

## Python

```python
import expressir
wire = expressir.parse_schema(open("schema.exp").read())
print(expressir.format(expressir.attach_remarks(wire, source)))
```

## TypeScript / wasm

```ts
import { wireSchema, attachRemarks, format } from "@expressir/expressir";
const wire = wireSchema(source);
console.log(format(attachRemarks(wire, source)));
```

## Rust

```rust
let tree = expressir_rs::ParsedTree::parse(&source)?;
let wire = tree.to_model_json("schema.exp")?;
```

## C

```c
char *wire = expr_parse_schema(source);
if (!wire) { fprintf(stderr, "%s\n", expr_last_error()); }
expr_string_free(wire);
```
