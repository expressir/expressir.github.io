// Single source of truth for the audience / use-case pages under /use-cases/.
export interface UseCase {
  slug: string;
  title: string;
  navTitle: string;
  icon: string;
  accent: string;
  summary: string;
  audience: string;
  related: string[];
}

export const useCases: UseCase[] = [
  {
    slug: "ai-and-mcp-agents",
    title: "AI and MCP agents",
    navTitle: "AI & MCP agents",
    icon: "spark",
    accent: "#66c4ab",
    summary:
      "Deterministic, clause-cited schema and instance validation for AI agents and agent tools — a shipped stdio MCP server with 21 tools, JSON Schema and OWL grounding, and offline wasm execution.",
    audience:
      "AI platform teams, agent-tool authors, and engineering automation groups",
    related: ["developer-tools-and-lsp", "schema-ci-and-governance"],
  },
  {
    slug: "schema-ci-and-governance",
    title: "Schema CI and governance",
    navTitle: "Schema CI & governance",
    icon: "shield-check",
    accent: "#e48d67",
    summary:
      "Put EXPRESS schema changes through the same gates as code: semantic checks, breaking-change classification, semantic compare and patch, and minimal-diff formatting.",
    audience:
      "Standards editors, schema maintainers, and PLM governance teams",
    related: ["step-plm-interchange", "developer-tools-and-lsp"],
  },
  {
    slug: "step-plm-interchange",
    title: "STEP and PLM interchange",
    navTitle: "STEP & PLM interchange",
    icon: "arrows",
    accent: "#5b9cd4",
    summary:
      "Part 21 reading and validation, Part 28 XML, XSD derivation and longform flattening for AP203, AP214 and AP242 schemas — in one engine, in every language.",
    audience:
      "PLM and CAD data-exchange engineers, STEP translators, and manufacturing pipelines",
    related: ["digital-product-passport", "schema-ci-and-governance"],
  },
  {
    slug: "digital-product-passport",
    title: "Digital product passport",
    navTitle: "Digital product passport",
    icon: "passport",
    accent: "#a4d9cc",
    summary:
      "Readiness for ESPR and the 2027 battery passport: schema-backed product data validation with deterministic receipts, and JSON Schema, OWL and Part 28 XML exports.",
    audience:
      "Manufacturing data teams, ESPR/DPP implementers, and product-data architects",
    related: ["step-plm-interchange", "bim-ifc"],
  },
  {
    slug: "bim-ifc",
    title: "BIM and IFC",
    navTitle: "BIM & IFC",
    icon: "building",
    accent: "#bcd6f0",
    summary:
      "Parse, check, compare and export EXPRESS-based IFC schemas in your pipeline or the browser playground — schema semantics only; not a geometry engine or an IDS geometry checker.",
    audience:
      "BIM tool developers, IFC translators, and construction-tech teams",
    related: ["digital-product-passport", "step-plm-interchange"],
  },
  {
    slug: "developer-tools-and-lsp",
    title: "Developer tools and LSP",
    navTitle: "Developer tools & LSP",
    icon: "code",
    accent: "#2f75b9",
    summary:
      "Build editors, linters and schema tools on a stdio LSP 3.17 server, an incremental edit fast lane, clause-cited diagnostics, formatters and bindings in every language.",
    audience:
      "Editor and IDE plugin authors, tooling engineers, and schema-browser builders",
    related: ["ai-and-mcp-agents", "schema-ci-and-governance"],
  },
];

export const useCaseBySlug = (slug: string): UseCase | undefined =>
  useCases.find((useCase) => useCase.slug === slug);
