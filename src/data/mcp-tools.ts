// The 21 tools exposed by `expressir mcp` (expressir 2.5.57), grouped by
// domain for the /mcp/ page. Names and purposes follow the shipped MCP guide
// (docs/_guides/cli/mcp-server.adoc) and the tool registry in the gem.

export interface McpTool {
  name: string;
  description: string;
}

export interface McpToolGroup {
  id: string;
  title: string;
  blurb: string;
  tools: McpTool[];
}

export const mcpToolGroups: McpToolGroup[] = [
  {
    id: "schema-analysis",
    title: "Schema analysis",
    blurb: "Read, check and document an EXPRESS schema without changing it.",
    tools: [
      {
        name: "parse_schema",
        description:
          "Parse source or path(s) into a compact schema inventory (default) or the full model wire (format: \"wire\").",
      },
      {
        name: "check",
        description:
          "Semantic checker: eeng check-p11 notes, expression type checks and 1994/2004 dialect diagnostics; returns clause-cited findings.",
      },
      {
        name: "format",
        description:
          "Format source, path or a model wire; no_remarks and keep_untagged_remarks select the remark face.",
      },
      {
        name: "schema_inventory",
        description: "Per-schema counts, declaration names, interfaces and totals.",
      },
      {
        name: "coverage",
        description: "Documentation coverage overall, per directory and per file.",
      },
      {
        name: "remarks",
        description: "Scan tail and embedded remarks with byte positions, lines, tags and formats.",
      },
      {
        name: "xref",
        description: "eengine-style per-instance cross-reference report over a schema and population.",
      },
    ],
  },
  {
    id: "change-and-composition",
    title: "Change, composition and sessions",
    blurb: "Diff, patch, flatten and edit schemas the way a code agent does.",
    tools: [
      {
        name: "compare",
        description:
          "SchemaCompare deltas with change classification; patch: true adds the derived PATCH_SCHEMA.",
      },
      {
        name: "patch",
        description:
          "Apply an eengine-style PATCH_SCHEMA to a base schema and return the formatted result.",
      },
      {
        name: "concat_schema",
        description: "Concatenate the interface closure of a root schema file.",
      },
      {
        name: "flatten_schema",
        description: "Flatten an input to an ISO 10303-11:1994 longform schema (SHTOLO).",
      },
      {
        name: "session",
        description:
          "Incremental edit session: new, apply_edit, wire, close, list, plus stateless edit.",
      },
    ],
  },
  {
    id: "populations-and-evaluation",
    title: "Populations and evaluation",
    blurb: "Validate, type and evaluate ISO 10303-21 data against the schema.",
    tools: [
      {
        name: "validate_population",
        description:
          "ISO 10303-21 clause 12 exchange-structure validation of a Part 21 population against a schema.",
      },
      {
        name: "validate_population_semantic",
        description:
          "Entity WHERE rules (over subtypes), UNIQUE rules and global RULE checks over a population.",
      },
      {
        name: "type_population",
        description:
          "ISO 10303-11 9.2.5 instance typing: the entities each instance conforms to plus typing issues.",
      },
      {
        name: "evaluate",
        description:
          "Evaluate an expression, builtin call, schema function, WHERE-rule check (rules) or population check (population).",
      },
    ],
  },
  {
    id: "interchange",
    title: "Interchange and Part 28",
    blurb: "Render a schema into the formats consumers ask for.",
    tools: [
      {
        name: "interop",
        description:
          "Render to json_schema, owl, xsd, expressg (SVG) or xmi.",
      },
      {
        name: "p28",
        description:
          "ISO 10303-28: xsd derivation, uos_emit, uos_parse and document_parse.",
      },
    ],
  },
  {
    id: "lsp-document-engines",
    title: "LSP document engines",
    blurb: "The editor-grade symbol and rename engines, exposed as tools.",
    tools: [
      {
        name: "lsp_symbols",
        description: "Document symbols in LSP DocumentSymbol shape.",
      },
      {
        name: "lsp_inventory",
        description: "Declarations and resolved references of a document.",
      },
      {
        name: "lsp_rename_edits",
        description:
          "Rename edits for a declaration and its references, addressed by position or symbol path.",
      },
    ],
  },
];

export const mcpTools: McpTool[] = mcpToolGroups.flatMap((group) => group.tools);

export const MCP_TOOL_COUNT = 21;
