// Pure helpers behind the Export and Remarks playground actions.
// Kept outside the page script so the node:test suite exercises the exact
// wasm call shapes: json_schema and owl take one schema object JSON (a
// `schemas[i]` entry of the repository wire), never the whole wire.

export type ExportFormat = "json-schema" | "owl";

export interface EngineExports {
  parse_schema(source: string): string;
  json_schema(schema_json: string): string;
  owl(schema_json: string, base_iri?: string | null): string;
  scan_remarks(source: string, annotations: boolean): string;
}

export interface RemarkUnit {
  position: number;
  end_position: number;
  line: number;
  text: string;
  tag: string | null;
  format: string;
}

export interface SchemaPick {
  index: number;
  count: number;
  name: string;
  schemaJson: string;
}

export interface JsonSchemaSummary {
  definitions: number;
  rootTypes: number;
}

export interface OwlSummary {
  classes: number;
  properties: number;
  datatypes: number;
}

const REMARK_FORMAT_LABELS: Record<string, string> = {
  tail: "Tail",
  embedded: "Embedded",
  tail_annotation: "Tail annotation",
  embedded_annotation: "Embedded annotation",
};

export const remarkFormatLabel = (format: string): string =>
  REMARK_FORMAT_LABELS[format] ?? format;

export const isAnnotationFormat = (format: string): boolean =>
  format === "tail_annotation" || format === "embedded_annotation";

/** Schema names in declaration order, for the Export schema picker. */
export function schemaNames(
  engine: Pick<EngineExports, "parse_schema">,
  source: string,
): string[] {
  const schemas = JSON.parse(engine.parse_schema(source)) as { name?: unknown }[];
  return schemas.map((schema, index) =>
    typeof schema.name === "string" && schema.name ? schema.name : `schema ${index + 1}`,
  );
}

/** Pick one schema out of the repository wire; out-of-range falls back to the first. */
export function pickSchema(wireJson: string, requestedIndex: number): SchemaPick {
  const repo = JSON.parse(wireJson) as { schemas?: unknown };
  const schemas = (Array.isArray(repo.schemas) ? repo.schemas : []).filter(
    (schema): schema is Record<string, unknown> => !!schema && typeof schema === "object",
  );
  if (schemas.length === 0) {
    throw new Error("The source declares no schemas to export.");
  }
  const index =
    Number.isInteger(requestedIndex) && requestedIndex >= 0 && requestedIndex < schemas.length
      ? requestedIndex
      : 0;
  const schema = schemas[index];
  const name =
    typeof schema.id === "string" && schema.id ? schema.id : `schema ${index + 1}`;
  return { index, count: schemas.length, name, schemaJson: JSON.stringify(schema) };
}

/** Run the interop export for one picked schema (OWL uses the engine's default base IRI). */
export function exportText(
  engine: EngineExports,
  schemaJson: string,
  format: ExportFormat,
): string {
  return format === "owl" ? engine.owl(schemaJson, null) : engine.json_schema(schemaJson);
}

/** Scan remarks (and, when annotations is on, EXPRESSdoc annotations) from raw source. */
export function scanRemarks(
  engine: Pick<EngineExports, "scan_remarks">,
  source: string,
  annotations: boolean,
): RemarkUnit[] {
  return JSON.parse(engine.scan_remarks(source, annotations)) as RemarkUnit[];
}

/** Count the top-level definitions and root union arms of a JSON Schema document. */
export function summarizeJsonSchema(text: string): JsonSchemaSummary {
  const doc = JSON.parse(text) as { $defs?: unknown; anyOf?: unknown };
  const defs = doc.$defs && typeof doc.$defs === "object" ? Object.keys(doc.$defs) : [];
  return {
    definitions: defs.length,
    rootTypes: Array.isArray(doc.anyOf) ? doc.anyOf.length : 0,
  };
}

/** Count the named OWL blocks in a Turtle export (inline union classes are not counted). */
export function summarizeOwl(turtle: string): OwlSummary {
  const count = (pattern: RegExp) => turtle.match(pattern)?.length ?? 0;
  return {
    classes: count(/^\S+ a owl:Class ;/gm),
    properties: count(/^\S+ a owl:(?:DatatypeProperty|ObjectProperty) ;/gm),
    datatypes: count(/^\S+ a rdfs:Datatype ;/gm),
  };
}

/** Lowercase, hyphenated schema name for download filenames. */
export function slugName(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "schema";
}
