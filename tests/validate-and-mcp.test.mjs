import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  CANONICALIZATION,
  RECEIPT_VERSION,
  buildReceipt,
  canonicalJson,
  normalizeFindings,
  normalizePopulationReport,
  sha256Hex,
  verifyReceipt,
} from "../src/lib/receipt.ts";
import { VALIDATION_EXAMPLES, validationExampleById } from "../src/data/validate-examples.ts";
import { MCP_TOOL_COUNT, mcpToolGroups, mcpTools } from "../src/data/mcp-tools.ts";
import { projects } from "../src/data/projects.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const WASM_DIR = join(ROOT, "public/wasm");
const read = (relPath) => readFileSync(join(ROOT, relPath), "utf8");

// Index-based <script> removal (no regex tag surgery) for the page source
// strings this suite inspects.
function stripScripts(source) {
  let text = source;
  for (;;) {
    const lower = text.toLowerCase();
    const start = lower.indexOf("<script");
    if (start === -1) break;
    const end = lower.indexOf("</script>", start + 7);
    if (end === -1) break;
    text = text.slice(0, start) + text.slice(end + 9);
  }
  return text;
}

let engine;
let buildInfo;

function parseBuiltFrom(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const commit = lines[0] || "unknown";
  let version = "v0.0.0";
  let build = "unknown";
  if (lines.length > 1) {
    const rest = lines.slice(1).join(" ").replace(/^built with:\s*/i, "");
    const match = /expressir-rs\s+(v\d+(?:\.\d+)*)/.exec(rest);
    if (match) version = match[1];
    build = rest.replace(/\s*\(expressir-rs\s+v[^)]*\)\s*$/, "").trim() || build;
  }
  return { name: "expressir-rs", version, commit, build };
}

before(async () => {
  const mod = await import(pathToFileURL(join(WASM_DIR, "expressir.js")).href);
  await mod.default({ module_or_path: readFileSync(join(WASM_DIR, "expressir_bg.wasm")) });
  engine = mod;
  const expressir = projects.find((project) => project.name === "expressir");
  buildInfo = {
    tool: { name: "expressir", version: expressir?.version || "unknown" },
    engine: parseBuiltFrom(read("public/wasm/BUILT_FROM")),
  };
});

// Mirror the page's validation pipeline over the real vendored wasm.
function computeValidation(schemaText, populationText, dialect = "default") {
  const wire = engine.wire_schema(schemaText);
  const attached = engine.attach_remarks(wire, schemaText, false);
  const findings = normalizeFindings(
    JSON.parse(engine.check(attached, dialect === "1994" ? "1994" : null)),
  );
  const schemas = JSON.parse(engine.parse_schema(schemaText));
  const entities = schemas.flatMap((schema) => schema.entities.map((entity) => entity.name));
  let population = null;
  if (populationText.trim()) {
    const inventory = JSON.parse(engine.parse_population(populationText));
    const verdict = JSON.parse(engine.validate_population(JSON.stringify(entities), populationText));
    const semantic = JSON.parse(engine.validate_population_semantic(attached, 0, populationText));
    const typed = JSON.parse(engine.type_population(attached, 0, populationText));
    const issues = [];
    let typedCount = 0;
    for (const row of typed.results) {
      for (const message of row.issues) issues.push({ instance: row.id, message });
      if (row.issues.length === 0 && row.entities.length > 0) typedCount++;
    }
    population = normalizePopulationReport({
      valid: Boolean(verdict.valid),
      records: inventory.records.length,
      keyword_errors: verdict.errors,
      semantic_notes: semantic.notes,
      semantic_error: null,
      typing: { instances: typed.results.length, typed: typedCount, issues, error: null },
    });
  }
  return { findings, population, schemas, entities };
}

async function receiptFor(example, overrides = {}) {
  const dialect = example.dialect === "1994" ? "1994" : "default";
  const result = overrides.result ?? computeValidation(example.schema, example.population, dialect);
  return buildReceipt({
    build: buildInfo,
    dialect,
    schema: { name: "schema.exp", text: example.schema },
    population: example.population.trim()
      ? { name: "population.p21", text: example.population }
      : null,
    findings: overrides.findings ?? result.findings,
    populationReport: overrides.population === undefined ? result.population : overrides.population,
  });
}

describe("Browser receipt: canonical JSON and digests", () => {
  it("sorts object keys recursively, keeps array order and emits no whitespace", () => {
    const value = { z: 1, a: { d: [2, { y: 2, x: 1 }], c: "two words" }, m: null, b: true };
    assert.equal(
      canonicalJson(value),
      '{"a":{"c":"two words","d":[2,{"x":1,"y":2}]},"b":true,"m":null,"z":1}',
    );
    assert.equal(canonicalJson([3, 1, 2]), "[3,1,2]");
    assert.equal(canonicalJson({ keep: 1, drop: undefined, fn: () => 1 }), '{"keep":1}');
    assert.equal(canonicalJson([undefined, () => 1]), "[null,null]");
    assert.equal(canonicalJson("a\n\"b\""), '"a\\n\\"b\\""');
  });

  it("computes SHA-256 hex digests with WebCrypto", async () => {
    assert.equal(
      await sha256Hex(""),
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    );
    assert.equal(
      await sha256Hex("abc"),
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
    assert.equal(await sha256Hex(new TextEncoder().encode("abc")), await sha256Hex("abc"));
  });

  it("builds a deterministic canonical receipt with tool and engine identity", async () => {
    const example = validationExampleById("population-invalid");
    const first = await receiptFor(example);
    const second = await receiptFor(example);
    const json = canonicalJson(first);
    assert.equal(json, canonicalJson(second), "same inputs must produce identical receipts");
    assert.equal(canonicalJson(JSON.parse(json)), json, "serialized receipt must already be canonical");

    assert.equal(first.canonicalization, CANONICALIZATION);
    assert.equal(first.receipt_version, RECEIPT_VERSION);
    assert.equal(first.tool.name, "expressir");
    assert.equal(first.tool.version, buildInfo.tool.version);
    assert.deepEqual(first.engine, buildInfo.engine);
    assert.equal(first.engine.version, "v2.5.32");
    assert.match(first.engine.commit, /^[0-9a-f]{40}$/);
    assert.equal(first.dialect, null);
    assert.deepEqual(first.options, { dialect: "default" });
    assert.equal(first.inputs.schema.name, "schema.exp");
    assert.equal(first.inputs.schema.bytes, Buffer.byteLength(example.schema, "utf8"));
    assert.match(first.inputs.schema.sha256, /^[0-9a-f]{64}$/);
    assert.equal(first.inputs.population.bytes, Buffer.byteLength(example.population, "utf8"));
    assert.match(first.inputs.population.sha256, /^[0-9a-f]{64}$/);
    assert.match(first.receipt_digest, /^[0-9a-f]{64}$/);
    assert.equal("generated_at" in first, false, "no timestamp in a deterministic receipt");
    assert.equal("signature" in first, false, "the browser never signs");
  });

  it("digests the receipt without receipt_digest and signature", async () => {
    const example = validationExampleById("findings");
    const receipt = await receiptFor(example);
    const { receipt_digest, ...body } = receipt;
    assert.equal(receipt_digest, await sha256Hex(canonicalJson(body)));

    const signed = { ...receipt, signature: { alg: "ed25519", value: "AAAA" } };
    const { receipt_digest: _d, signature: _s, ...signedBody } = signed;
    assert.equal(receipt_digest, await sha256Hex(canonicalJson(signedBody)));
  });

  it("changes the receipt when inputs, dialect or findings change", async () => {
    const example = validationExampleById("findings");
    const base = await receiptFor(example);
    const changedText = await receiptFor({ ...example, schema: `${example.schema}\n` });
    assert.notEqual(changedText.inputs.schema.sha256, base.inputs.schema.sha256);
    assert.notEqual(changedText.receipt_digest, base.receipt_digest);

    const dialect = await receiptFor({ ...example, dialect: "1994" });
    assert.equal(dialect.dialect, "10303-11:1994");
    assert.deepEqual(dialect.options, { dialect: "1994" });
    assert.ok(dialect.findings.length > base.findings.length);
    assert.notEqual(dialect.receipt_digest, base.receipt_digest);

    const withoutPopulation = await receiptFor(validationExampleById("findings"));
    assert.equal(withoutPopulation.population, null);
    assert.equal("population" in withoutPopulation.inputs, false);
  });

  it("counts checker findings and population errors into the summary", async () => {
    const findingsReceipt = await receiptFor(validationExampleById("findings"));
    assert.deepEqual(findingsReceipt.summary.checker, { errors: 2, warnings: 1, notes: 0, total: 3 });
    assert.equal(findingsReceipt.summary.population, null);
    assert.equal(findingsReceipt.summary.errors, 2);
    assert.equal(findingsReceipt.summary.warnings, 1);
    assert.equal(findingsReceipt.summary.total, 3);
    assert.equal(findingsReceipt.summary.ok, false);

    const invalidReceipt = await receiptFor(validationExampleById("population-invalid"));
    assert.equal(invalidReceipt.summary.checker.total, 0);
    assert.equal(invalidReceipt.population.valid, false);
    assert.equal(invalidReceipt.population.keyword_errors.length, 1);
    assert.equal(invalidReceipt.population.semantic_notes.length, 1);
    assert.equal(invalidReceipt.population.typing.issues.length, 1);
    assert.equal(invalidReceipt.summary.population.errors, 3);
    assert.equal(invalidReceipt.summary.errors, 3);
    assert.equal(invalidReceipt.summary.ok, false);

    const validReceipt = await receiptFor(validationExampleById("population-valid"));
    assert.equal(validReceipt.population.valid, true);
    assert.equal(validReceipt.summary.errors, 0);
    assert.equal(validReceipt.summary.ok, true);
  });
});

describe("receipt verification against current inputs", () => {
  it("verifies a receipt that matches the current inputs", async () => {
    const example = validationExampleById("population-invalid");
    const recorded = JSON.parse(canonicalJson(await receiptFor(example)));
    const current = await receiptFor(example);
    const outcome = await verifyReceipt(recorded, current);
    assert.equal(outcome.verified, true, JSON.stringify(outcome.checks.filter((c) => !c.ok)));
    assert.equal(outcome.signed, false);
    const ids = outcome.checks.map((check) => check.id);
    for (const id of [
      "receipt_format",
      "receipt_digest_integrity",
      "receipt_digest",
      "schema_digest",
      "population_digest",
      "dialect",
      "findings",
      "population",
      "summary",
      "engine",
      "tool",
      "signature",
    ]) {
      assert.ok(ids.includes(id), `missing check ${id}`);
    }
    assert.ok(outcome.checks.every((check) => check.ok));
  });

  it("reports mismatches when the schema or population changes", async () => {
    const example = validationExampleById("population-valid");
    const recorded = await receiptFor(example);
    const changedPopulation = await receiptFor({
      ...example,
      population: example.population.replace("#3=PART('wheel');", "#3=PART('tyre');"),
    });
    const outcome = await verifyReceipt(recorded, changedPopulation);
    assert.equal(outcome.verified, false);
    const failed = outcome.checks.filter((check) => !check.ok).map((check) => check.id);
    assert.ok(failed.includes("population_digest"));
    assert.ok(failed.includes("receipt_digest"));
    assert.ok(failed.includes("schema_digest") === false, "schema text did not change");

    const changedSchema = await verifyReceipt(recorded, await receiptFor({ ...example, schema: `${example.schema}\n` }));
    assert.equal(changedSchema.verified, false);
    assert.ok(changedSchema.checks.some((check) => check.id === "schema_digest" && !check.ok));
  });

  it("reports a findings mismatch even when the input digests agree", async () => {
    const example = validationExampleById("findings");
    const result = computeValidation(example.schema, example.population, "default");
    assert.ok(result.findings.length > 0);
    const recorded = await receiptFor(example, { findings: [] });
    const current = await receiptFor(example);
    const outcome = await verifyReceipt(recorded, current);
    assert.equal(outcome.verified, false);
    const byId = Object.fromEntries(outcome.checks.map((check) => [check.id, check]));
    assert.equal(byId.schema_digest.ok, true);
    assert.equal(byId.findings.ok, false);
    assert.equal(byId.summary.ok, false);
    assert.equal(byId.receipt_digest.ok, false);
  });

  it("reports a population-presence mismatch", async () => {
    const example = validationExampleById("findings");
    const recorded = await receiptFor(example);
    const withPopulation = await receiptFor({
      ...example,
      population: validationExampleById("population-valid").population,
    });
    const outcome = await verifyReceipt(recorded, withPopulation);
    assert.equal(outcome.verified, false);
    const byId = Object.fromEntries(outcome.checks.map((check) => [check.id, check]));
    assert.equal(byId.population_digest.ok, false);
    assert.equal(byId.population.ok, false);
  });

  it("detects a tampered receipt body and an unverifiable signature", async () => {
    const example = validationExampleById("findings");
    const receipt = JSON.parse(canonicalJson(await receiptFor(example)));
    const current = await receiptFor(example);

    const tampered = structuredClone(receipt);
    tampered.findings[0].message = `${tampered.findings[0].message} (edited)`;
    const tamperOutcome = await verifyReceipt(tampered, current);
    assert.equal(tamperOutcome.verified, false);
    const byId = Object.fromEntries(tamperOutcome.checks.map((check) => [check.id, check]));
    assert.equal(byId.receipt_digest_integrity.ok, false);
    assert.equal(byId.findings.ok, false);

    const signed = { ...receipt, signature: { alg: "ed25519", value: "AAAA" } };
    const signedOutcome = await verifyReceipt(signed, current);
    assert.equal(signedOutcome.signed, true);
    assert.equal(signedOutcome.verified, false);
    const signedChecks = Object.fromEntries(signedOutcome.checks.map((check) => [check.id, check]));
    assert.equal(signedChecks.receipt_digest_integrity.ok, true, "signature is excluded from the digest");
    assert.equal(signedChecks.signature.ok, false);

    const notObject = await verifyReceipt(["not", "a", "receipt"], current);
    assert.equal(notObject.verified, false);
    assert.equal(notObject.checks[0].id, "receipt_format");
  });
});

describe("validation examples against the vendored wasm", () => {
  it("covers schema checker findings and the 1994 dialect", () => {
    const findingsExample = validationExampleById("findings");
    const result = computeValidation(findingsExample.schema, findingsExample.population);
    const byId = Object.fromEntries(result.findings.map((finding) => [finding.id, finding]));
    assert.deepEqual(Object.keys(byId).sort(), [
      "check_duplicate_declaration",
      "check_string_no_schema",
      "check_unresolved_ref",
    ]);
    assert.equal(byId.check_duplicate_declaration.severity, "error");
    assert.equal(byId.check_duplicate_declaration.schema, "demo");
    assert.equal(byId.check_unresolved_ref.severity, "error");
    assert.equal(byId.check_string_no_schema.severity, "warning");

    const dialectExample = validationExampleById("dialect-1994");
    const dialect = computeValidation(dialectExample.schema, dialectExample.population, dialectExample.dialect);
    assert.equal(dialect.findings.filter((finding) => finding.id === "check_dialect_2004_only").length, 3);
    assert.ok(dialect.findings.length > result.findings.length);

    const clean = validationExampleById("clean");
    assert.deepEqual(computeValidation(clean.schema, clean.population).findings, []);
  });

  it("validates and types a Part 21 population", () => {
    const valid = validationExampleById("population-valid");
    const ok = computeValidation(valid.schema, valid.population);
    assert.equal(ok.findings.length, 0);
    assert.equal(ok.population.valid, true);
    assert.equal(ok.population.records, 3);
    assert.deepEqual(ok.population.keyword_errors, []);
    assert.deepEqual(ok.population.semantic_notes, []);
    assert.equal(ok.population.typing.instances, 3);
    assert.equal(ok.population.typing.typed, 3);
    assert.deepEqual(ok.population.typing.issues, []);

    const invalid = validationExampleById("population-invalid");
    const bad = computeValidation(invalid.schema, invalid.population);
    assert.equal(bad.population.valid, false);
    assert.equal(bad.population.records, 4);
    assert.deepEqual(bad.population.keyword_errors, ["#4: unknown entity keyword WIDGET"]);
    assert.equal(bad.population.semantic_notes[0].id, "p21_unknown_entity");
    assert.equal(bad.population.semantic_notes[0].instance, 4);
    assert.equal(bad.population.typing.issues.length, 1);
    assert.equal(bad.population.typing.issues[0].instance, 4);
  });

  it("round-trips a receipt built from real engine output through verification", async () => {
    const example = validationExampleById("population-invalid");
    const receipt = await receiptFor(example);
    const parsed = JSON.parse(canonicalJson(receipt));
    const outcome = await verifyReceipt(parsed, await receiptFor(example));
    assert.equal(outcome.verified, true);
    assert.match(receipt.receipt_digest, /^[0-9a-f]{64}$/);
  });
});

describe("browser validator page wiring", () => {
  const source = read("src/pages/validate.astro");
  const markup = stripScripts(source);

  it("renders the required controls and result regions", () => {
    for (const id of [
      "val-app",
      "val-example",
      "val-dialect",
      "val-run",
      "val-engine-note",
      "val-schema",
      "val-population",
      "val-results",
      "val-status",
      "val-copy",
      "receipt-generate",
      "receipt-copy",
      "receipt-download",
      "receipt-file",
      "receipt-paste",
      "receipt-verify",
      "receipt-status",
      "receipt-output",
      "receipt-verify-result",
    ]) {
      assert.match(markup, new RegExp(`id="${id}"`), `markup is missing id="${id}"`);
    }
    const ids = new Set([...markup.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
    const referenced = [...source.matchAll(/getElementById\("([^"]+)"\)/g)].map((match) => match[1]);
    assert.ok(referenced.length > 0);
    for (const id of referenced) {
      assert.ok(ids.has(id), `getElementById("${id}") has no matching element in the markup`);
    }
  });

  it("uses only wasm exports declared by the vendored expressir.d.ts module", async () => {
    const dts = read("public/wasm/expressir.d.ts");
    const declared = new Set(
      [...dts.matchAll(/export function ([a-z0-9_]+)\(/g)].map((match) => match[1]),
    );
    const calls = new Set(
      [...source.matchAll(/engine!?\.([a-z0-9_]+)\(/g)].map((match) => match[1]),
    );
    for (const name of [
      "wire_schema",
      "attach_remarks",
      "check",
      "parse_schema",
      "parse_population",
      "validate_population",
      "validate_population_semantic",
      "type_population",
    ]) {
      assert.ok(calls.has(name), `page does not use the ${name} export`);
    }
    for (const name of calls) {
      assert.ok(declared.has(name), `engine.${name} is not declared in expressir.d.ts`);
      assert.equal(typeof engine[name], "function", `engine.${name} is not exported by the vendored wasm`);
    }
    assert.equal(typeof engine.default, "function");
  });

  it("loads the wasm module the same way as the playground", () => {
    const playground = read("src/pages/playground.astro");
    for (const snippet of [
      'new URL(`${import.meta.env.BASE_URL}wasm/`, window.location.origin).href',
      "await import(/* @vite-ignore */ `${engineBase}expressir.js`)",
      'await mod.default({ module_or_path: new URL("expressir_bg.wasm", engineBase) })',
    ]) {
      assert.ok(source.includes(snippet), `validate.astro is missing: ${snippet}`);
      assert.ok(playground.includes(snippet), `playground.astro changed its loader: ${snippet}`);
    }
  });

  it("implements deterministic receipts with WebCrypto and CLI-only signing copy", () => {
    const receiptLib = read("src/lib/receipt.ts");
    assert.match(receiptLib, /subtle\.digest\("SHA-256"/);
    assert.match(receiptLib, /receipt_digest/);
    assert.match(source, /buildReceipt\(/);
    assert.match(source, /verifyReceipt\(/);
    assert.match(source, /expressir-receipt\.json/);
    assert.match(source, /validation-receipts\.adoc/);
    assert.match(source, /expressir receipt --sign/);
    assert.match(source, /Nothing is uploaded/);
    assert.match(source, /Browser-side validation/);
    assert.match(source, /Signing is CLI-only/);
    assert.doesNotMatch(source, /server-side validation/i);
    assert.doesNotMatch(source, /hosted validator/i);
  });

  it("ships validation examples that every selector option can load", () => {
    assert.ok(VALIDATION_EXAMPLES.length >= 4);
    const ids = new Set(VALIDATION_EXAMPLES.map((example) => example.id));
    assert.equal(ids.size, VALIDATION_EXAMPLES.length, "example ids must be unique");
    for (const example of VALIDATION_EXAMPLES) {
      assert.ok(example.label.length > 0);
      assert.ok(example.schema.length > 0, `${example.id} needs a schema`);
      assert.ok(["", "1994"].includes(example.dialect));
      assert.equal(validationExampleById(example.id).id, example.id);
    }
    assert.match(markup, /VALIDATION_EXAMPLES\.map\(\(example\) => \(/);
    assert.match(markup, /<option value=\{example\.id\}>\{example\.label\}<\/option>/);
  });
});

describe("MCP server page", () => {
  const source = read("src/pages/mcp.astro");
  const markup = stripScripts(source);

  it("renders the page with the setup config, protocol notes and catalog groups", () => {
    assert.ok(existsSync(join(ROOT, "src/pages/mcp.astro")));
    assert.match(markup, /<h1 class="page-title">Expressir MCP server<\/h1>/);
    assert.match(markup, /id="setup"/);
    assert.match(markup, /id="tools"/);
    assert.match(markup, /id="why"/);
    assert.match(markup, /id="workflow"/);
    assert.match(source, /gem install expressir/);
    assert.match(source, /"mcpServers"/);
    assert.match(source, /"command": "expressir"/);
    assert.match(source, /"args": \["mcp"\]/);
    assert.match(source, /expressir mcp/);
    assert.match(source, /2025-03-26/);
    assert.match(source, /2024-11-05/);
    assert.match(source, /tools\/list/);
    assert.match(source, /tools\/call/);
    assert.match(source, /isError/);
    assert.match(source, /stdio/);
    assert.match(source, /not a hosted service/);
    assert.match(source, /no network/i);
    assert.match(source, /mcpToolGroups\.map/);
  });

  it("lists exactly the 21 shipped tools, grouped by domain", () => {
    const expected = [
      "parse_schema",
      "check",
      "format",
      "validate_population",
      "validate_population_semantic",
      "type_population",
      "xref",
      "compare",
      "patch",
      "interop",
      "evaluate",
      "p28",
      "remarks",
      "session",
      "schema_inventory",
      "coverage",
      "concat_schema",
      "flatten_schema",
      "lsp_symbols",
      "lsp_inventory",
      "lsp_rename_edits",
    ];
    assert.equal(MCP_TOOL_COUNT, 21);
    assert.equal(mcpTools.length, 21);
    assert.deepEqual(mcpTools.map((tool) => tool.name).sort(), [...expected].sort());
    assert.equal(new Set(mcpTools.map((tool) => tool.name)).size, 21, "tool names must be unique");
    assert.equal(
      mcpToolGroups.reduce((sum, group) => sum + group.tools.length, 0),
      21,
    );
    assert.ok(mcpToolGroups.length >= 4);
    for (const group of mcpToolGroups) {
      assert.ok(group.id.length > 0 && group.title.length > 0 && group.blurb.length > 0);
      for (const tool of group.tools) {
        assert.ok(tool.description.length > 10, `${tool.name} needs a description`);
      }
    }
    const toolsSource = read("src/data/mcp-tools.ts");
    for (const name of expected) {
      assert.ok(toolsSource.includes(`name: "${name}"`), `mcp-tools.ts is missing ${name}`);
    }
  });

  it("links the guide, catalog, validator, SDK and use case", () => {
    for (const href of [
      "https://github.com/expressir/expressir/blob/main/docs/_guides/cli/mcp-server.adoc",
      "/validate/",
      "/sdk/#mcp",
      "/use-cases/ai-and-mcp-agents/",
    ]) {
      assert.ok(source.includes(href), `mcp.astro is missing link ${href}`);
    }
    assert.match(source, /tools\/call/);
    assert.match(source, /"name":"check"/);
    assert.match(source, /"name":"validate_population"/);
    assert.match(source, /"name":"compare"/);
  });
});

describe("navigation, discoverability and action pins", () => {
  it("puts Validate near Playground in the header and validator/MCP links in the footer", () => {
    const header = read("src/components/SiteHeader.astro");
    assert.match(
      header,
      /\{ href: "\/playground\/", label: "Playground", active: isUnder\("\/playground"\) \},\s*\{ href: "\/validate\/", label: "Validate", active: isUnder\("\/validate"\) \},/,
    );
    const base = read("src/layouts/Base.astro");
    assert.match(base, /href="\/validate\/"/);
    assert.match(base, /href="\/mcp\/"/);
  });

  it("links /validate/ and /mcp/ from home, playground, SDK, standards and use cases", () => {
    const home = read("src/pages/index.astro");
    assert.match(home, /href: "\/validate\/"/);
    assert.match(home, /href: "\/mcp\/"/);

    const playground = read("src/pages/playground.astro");
    assert.match(playground, /href="\/validate\/"/);

    const sdk = read("src/pages/sdk.astro");
    assert.match(sdk, /id: "validate"/);
    assert.match(sdk, /href="\/validate\/"/);
    assert.match(sdk, /href="\/mcp\/"/);

    const standards = read("src/pages/standards.astro");
    assert.match(standards, /href: "\/validate\/"/);
    assert.match(standards, /href: "\/mcp\/"/);

    const ci = read("src/pages/use-cases/schema-ci-and-governance.md");
    assert.match(ci, /\(\/validate\/\)/);
    assert.match(ci, /\(\/mcp\/\)/);

    const ai = read("src/pages/use-cases/ai-and-mcp-agents.md");
    assert.match(ai, /\(\/mcp\/\)/);
    assert.match(ai, /\(\/validate\/\)/);

    const guide = read("src/pages/guide/index.md");
    assert.match(guide, /\(\/validate\/\)/);
    assert.match(guide, /\(\/mcp\/\)/);
  });

  it("pins every GitHub Action example to the released tag, never @main", () => {
    const files = [
      "src/pages/sdk.astro",
      "src/pages/use-cases/schema-ci-and-governance.md",
      "src/pages/mcp.astro",
      "src/pages/validate.astro",
      "src/pages/index.astro",
      "src/pages/standards.astro",
    ];
    for (const file of files) {
      const text = read(file);
      assert.doesNotMatch(text, /expressir\/expressir@main\b/, `${file} references @main`);
    }
    const versions = new Set();
    for (const file of files) {
      for (const match of read(file).matchAll(/expressir\/expressir@([A-Za-z0-9._-]+)/g)) {
        versions.add(match[1]);
      }
    }
    assert.deepEqual([...versions], ["v2.5.50"]);
  });
});
