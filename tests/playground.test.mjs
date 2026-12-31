import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { ACTIONS_BY_MODE, EXAMPLES } from "../src/data/playground-examples.ts";
import {
  exportText,
  isAnnotationFormat,
  pickSchema,
  remarkFormatLabel,
  scanRemarks,
  schemaNames,
  slugName,
  summarizeJsonSchema,
  summarizeOwl,
} from "../src/data/playground-engine.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const WASM_DIR = join(ROOT, "public/wasm");
const PLAYGROUND = readFileSync(join(ROOT, "src/pages/playground.astro"), "utf8");

let engine;

before(async () => {
  const mod = await import(pathToFileURL(join(WASM_DIR, "expressir.js")).href);
  await mod.default({ module_or_path: readFileSync(join(WASM_DIR, "expressir_bg.wasm")) });
  engine = mod;
});

describe("playground examples and actions", () => {
  it("gives every action in every mode an example", () => {
    const actions = new Set(Object.values(ACTIONS_BY_MODE).flat());
    assert.deepEqual([...actions].sort(), Object.keys(EXAMPLES).sort());
    for (const action of actions) {
      assert.ok(EXAMPLES[action].source.length > 0, `${action} needs a source example`);
      assert.ok(EXAMPLES[action].label.length > 0, `${action} needs a label`);
    }
  });

  it("registers Export and Remarks as schema actions and wires their markup", () => {
    assert.ok(ACTIONS_BY_MODE.schema.includes("export"));
    assert.ok(ACTIONS_BY_MODE.schema.includes("remarks"));
    assert.match(PLAYGROUND, /name="schema-action" value="export"/);
    assert.match(PLAYGROUND, /name="schema-action" value="remarks"/);
    assert.match(PLAYGROUND, /id="opt-export-format"/);
    assert.match(PLAYGROUND, /id="opt-export-schema"/);
    assert.match(PLAYGROUND, /data-options="export"/);
    assert.match(PLAYGROUND, /data-options="format remarks"/);
    assert.match(PLAYGROUND, /exportText\(engine!/);
    assert.match(PLAYGROUND, /pickSchema\(/);
    assert.match(PLAYGROUND, /scanRemarks\(/);
  });

  it("references only element ids the page renders", () => {
    const markup = PLAYGROUND.slice(0, PLAYGROUND.indexOf("<script"));
    const ids = new Set([...markup.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
    const referenced = [...PLAYGROUND.matchAll(/getElementById\("([^"]+)"\)/g)].map(
      (match) => match[1],
    );
    assert.ok(referenced.length > 0);
    for (const id of referenced) {
      assert.ok(ids.has(id), `getElementById("${id}") has no matching id in the markup`);
    }
  });
});

describe("Export action against the vendored wasm", () => {
  it("lists every schema in the export example for the schema picker", () => {
    const names = schemaNames(engine, EXAMPLES.export.source);
    assert.deepEqual(names, ["geometry", "survey"]);
  });

  it("picks one schema object out of the repository wire, not the whole wire", () => {
    const wire = engine.wire_schema(EXAMPLES.export.source);
    const geometry = pickSchema(wire, 0);
    assert.equal(geometry.index, 0);
    assert.equal(geometry.count, 2);
    assert.equal(geometry.name, "geometry");
    const schema = JSON.parse(geometry.schemaJson);
    assert.equal(schema._class, "Expressir::Model::Declarations::Schema");
    assert.equal(schema.id, "geometry");

    const survey = pickSchema(wire, 1);
    assert.equal(survey.index, 1);
    assert.equal(survey.name, "survey");

    // Out-of-range requests fall back to the first schema.
    assert.equal(pickSchema(wire, 99).name, "geometry");
    assert.equal(pickSchema(wire, Number.NaN).name, "geometry");
  });

  it("exports JSON Schema 2020-12 for a picked schema", () => {
    const wire = engine.wire_schema(EXAMPLES.export.source);
    const picked = pickSchema(wire, 0);
    const text = exportText(engine, picked.schemaJson, "json-schema");
    const doc = JSON.parse(text);
    assert.equal(doc.$schema, "https://json-schema.org/draft/2020-12/schema");
    assert.equal(doc.$id, "https://expressir.org/json-schema/geometry");
    assert.equal(doc.title, "geometry");
    assert.deepEqual(Object.keys(doc.$defs).sort(), ["circle", "color", "point"]);
    assert.deepEqual(doc.$defs.color.enum, ["red", "green", "blue"]);
    assert.equal(doc.$defs.circle.allOf[0].$ref, "#/$defs/point");
    assert.deepEqual(summarizeJsonSchema(text), { definitions: 3, rootTypes: 2 });
  });

  it("exports OWL/Turtle for the second schema in the picker", () => {
    const wire = engine.wire_schema(EXAMPLES.export.source);
    const picked = pickSchema(wire, 1);
    const turtle = exportText(engine, picked.schemaJson, "owl");
    assert.match(turtle, /^@prefix ex: <https:\/\/expressir\.org\/owl\/survey#> \.$/m);
    assert.match(turtle, /^<https:\/\/expressir\.org\/owl\/survey#> a owl:Ontology ;$/m);
    assert.match(turtle, /^ex:target a owl:Class ;$/m);
    assert.match(turtle, /^ex:station a owl:Class ;$/m);
    assert.match(turtle, /^ex:elevation a owl:DatatypeProperty ;$/m);
    assert.deepEqual(summarizeOwl(turtle), { classes: 3, properties: 5, datatypes: 0 });
  });

  it("builds download filenames from the schema name", () => {
    assert.equal(slugName("geometry"), "geometry");
    assert.equal(slugName("My Schema!"), "my-schema");
    assert.equal(slugName(""), "schema");
  });
});

describe("Remarks action against the vendored wasm", () => {
  it("scans plain, tail, tagged, and EXPRESSdoc remarks", () => {
    const source = EXAMPLES.remarks.source;
    const annotations = scanRemarks(engine, source, true);
    assert.equal(annotations.length, 5);
    assert.deepEqual(
      annotations.map((remark) => remark.format),
      ["embedded", "tail", "embedded", "embedded_annotation", "tail_annotation"],
    );
    const embeddedAnnotation = annotations.find(
      (remark) => remark.format === "embedded_annotation",
    );
    assert.equal(embeddedAnnotation.tag, "wheels.count");
    assert.equal(embeddedAnnotation.text, "number of wheels on the part");
    const tailAnnotation = annotations.find((remark) => remark.format === "tail_annotation");
    assert.equal(tailAnnotation.tag, "demo.tail");
    assert.equal(
      annotations.filter((remark) => remark.tag).length,
      3,
      "tagged: demo.part, wheels.count, demo.tail",
    );
    assert.equal(annotations.filter((remark) => isAnnotationFormat(remark.format)).length, 2);
    assert.ok(annotations.every((remark) => remark.line >= 1 && remark.position >= 0));
  });

  it("treats annotation markers as plain remarks when annotations are off", () => {
    const plain = scanRemarks(engine, EXAMPLES.remarks.source, false);
    assert.equal(plain.length, 5);
    assert.ok(plain.every((remark) => !isAnnotationFormat(remark.format)));
    assert.equal(plain.filter((remark) => remark.tag).length, 1);
  });

  it("returns an empty list for sources without remarks", () => {
    assert.deepEqual(scanRemarks(engine, "SCHEMA demo; END_SCHEMA;", true), []);
  });

  it("labels remark formats for display", () => {
    assert.equal(remarkFormatLabel("embedded"), "Embedded");
    assert.equal(remarkFormatLabel("tail_annotation"), "Tail annotation");
    assert.equal(remarkFormatLabel("unknown"), "unknown");
  });
});
