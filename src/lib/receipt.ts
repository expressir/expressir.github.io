// Deterministic browser validation receipts (/validate/).
//
// Pure helpers shared by the page script and the node:test suite. The receipt
// is canonical JSON (recursively sorted keys, compact separators, UTF-8) so
// identical inputs and the same engine build always produce the same bytes.
// The digest covers the canonical receipt without `receipt_digest` and
// `signature`, matching the CLI convention (docs/_guides/cli/validation-receipts.adoc).
// No signing happens here: Ed25519 signing and verification stay in the CLI.

export const CANONICALIZATION =
  "canonical JSON: recursively sorted object keys, UTF-8, compact separators";

export const RECEIPT_VERSION = 1;

export type Dialect = "default" | "1994";

export interface BuildIdentity {
  tool: { name: string; version: string };
  engine: { name: string; version: string; commit: string; build: string };
}

export interface InputFile {
  name: string;
  text: string;
}

export interface FileDigest {
  bytes: number;
  name: string;
  sha256: string;
}

export interface CheckerFinding {
  id: string;
  severity: string;
  schema?: string | null;
  message: string;
  clause?: string | null;
  path?: string | null;
  line?: number | null;
  column?: number | null;
}

export interface SemanticNote {
  id: string;
  severity: string;
  instance: number;
  message: string;
}

export interface TypingIssue {
  instance: number;
  message: string;
}

export interface TypingReport {
  instances: number;
  typed: number;
  issues: TypingIssue[];
  error: string | null;
}

export interface PopulationReport {
  valid: boolean;
  records: number;
  keyword_errors: string[];
  semantic_notes: SemanticNote[];
  semantic_error: string | null;
  typing: TypingReport;
}

export interface CountSet {
  errors: number;
  warnings: number;
  notes: number;
  total: number;
}

export interface ReceiptSummary extends CountSet {
  ok: boolean;
  checker: CountSet;
  population: CountSet | null;
}

export interface ReceiptInput {
  build: BuildIdentity;
  dialect: Dialect;
  schema: InputFile;
  population: InputFile | null;
  findings: CheckerFinding[];
  populationReport: PopulationReport | null;
}

export interface Receipt {
  canonicalization: string;
  dialect: string | null;
  engine: BuildIdentity["engine"];
  findings: CheckerFinding[];
  inputs: { schema: FileDigest; population?: FileDigest };
  options: { dialect: Dialect };
  population: PopulationReport | null;
  receipt_version: number;
  summary: ReceiptSummary;
  tool: BuildIdentity["tool"];
  receipt_digest: string;
}

export interface VerifyCheck {
  id: string;
  ok: boolean;
  detail: string;
}

export interface VerifyOutcome {
  verified: boolean;
  signed: boolean;
  checks: VerifyCheck[];
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOmittable(value: unknown): boolean {
  return value === undefined || typeof value === "function" || typeof value === "symbol";
}

/** Serialize a JSON value canonically: sorted object keys, no whitespace. */
export function canonicalJson(value: unknown): string {
  if (value === null) return "null";
  switch (typeof value) {
    case "string":
    case "boolean":
      return JSON.stringify(value);
    case "number":
      return Number.isFinite(value) ? JSON.stringify(value) : "null";
    case "bigint":
      return JSON.stringify(String(value));
    case "object":
      break;
    default:
      return "null";
  }
  if (Array.isArray(value)) {
    const items = value.map((item) => (isOmittable(item) ? "null" : canonicalJson(item)));
    return `[${items.join(",")}]`;
  }
  if (isPlainObject(value)) {
    const keys = Object.keys(value)
      .filter((key) => !isOmittable(value[key]))
      .sort();
    const pairs = keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`);
    return `{${pairs.join(",")}}`;
  }
  return "null";
}

export function utf8Bytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

/** SHA-256 hex digest of UTF-8 text or raw bytes (WebCrypto). */
export async function sha256Hex(input: string | Uint8Array): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error("WebCrypto SHA-256 is unavailable in this context (it requires HTTPS or localhost).");
  }
  const bytes = typeof input === "string" ? utf8Bytes(input) : input;
  const digest = await subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function normalizeFinding(finding: CheckerFinding): CheckerFinding {
  const out: CheckerFinding = {
    id: String(finding.id ?? "unknown"),
    severity: String(finding.severity ?? "note"),
    message: String(finding.message ?? ""),
  };
  if (finding.schema !== undefined && finding.schema !== null) out.schema = String(finding.schema);
  if (finding.clause !== undefined && finding.clause !== null && finding.clause !== "") {
    out.clause = String(finding.clause);
  }
  if (finding.path !== undefined && finding.path !== null && finding.path !== "") {
    out.path = String(finding.path);
  }
  if (typeof finding.line === "number" && Number.isFinite(finding.line)) {
    out.line = Math.trunc(finding.line);
  }
  if (typeof finding.column === "number" && Number.isFinite(finding.column)) {
    out.column = Math.trunc(finding.column);
  }
  return out;
}

function compareFindings(a: CheckerFinding, b: CheckerFinding): number {
  const left = [a.path ?? "", a.line ?? 0, a.column ?? 0, a.id, a.severity, a.schema ?? "", a.message];
  const right = [b.path ?? "", b.line ?? 0, b.column ?? 0, b.id, b.severity, b.schema ?? "", b.message];
  for (let i = 0; i < left.length; i++) {
    if (left[i] < right[i]) return -1;
    if (left[i] > right[i]) return 1;
  }
  return 0;
}

/** Normalize and order findings deterministically (CLI receipt order). */
export function normalizeFindings(findings: CheckerFinding[]): CheckerFinding[] {
  return findings.map(normalizeFinding).sort(compareFindings);
}

export function normalizePopulationReport(report: PopulationReport): PopulationReport {
  const semanticNotes = report.semantic_notes
    .map((note) => ({
      id: String(note.id ?? "unknown"),
      severity: String(note.severity ?? "note"),
      instance: Number.isFinite(note.instance) ? Math.trunc(note.instance) : 0,
      message: String(note.message ?? ""),
    }))
    .sort((a, b) => {
      if (a.instance !== b.instance) return a.instance - b.instance;
      const left = `${a.id}\u0000${a.severity}\u0000${a.message}`;
      const right = `${b.id}\u0000${b.severity}\u0000${b.message}`;
      return left < right ? -1 : left > right ? 1 : 0;
    });
  const issues = report.typing.issues
    .map((issue) => ({
      instance: Number.isFinite(issue.instance) ? Math.trunc(issue.instance) : 0,
      message: String(issue.message ?? ""),
    }))
    .sort((a, b) => {
      if (a.instance !== b.instance) return a.instance - b.instance;
      return a.message < b.message ? -1 : a.message > b.message ? 1 : 0;
    });
  return {
    valid: Boolean(report.valid),
    records: Number.isFinite(report.records) ? Math.trunc(report.records) : 0,
    keyword_errors: report.keyword_errors.map((message) => String(message)),
    semantic_notes: semanticNotes,
    semantic_error: report.semantic_error ?? null,
    typing: {
      instances: Number.isFinite(report.typing.instances) ? Math.trunc(report.typing.instances) : 0,
      typed: Number.isFinite(report.typing.typed) ? Math.trunc(report.typing.typed) : 0,
      issues,
      error: report.typing.error ?? null,
    },
  };
}

function countSeverities(items: { severity: string }[]): CountSet {
  let errors = 0;
  let warnings = 0;
  let notes = 0;
  for (const item of items) {
    if (item.severity === "error") errors++;
    else if (item.severity === "warning") warnings++;
    else notes++;
  }
  return { errors, warnings, notes, total: items.length };
}

/** Summary counts across the checker findings and, when present, population findings. */
export function summarize(
  findings: CheckerFinding[],
  population: PopulationReport | null,
): ReceiptSummary {
  const checker = countSeverities(findings);
  let populationCounts: CountSet | null = null;
  if (population) {
    const items: { severity: string }[] = [];
    for (const _ of population.keyword_errors) items.push({ severity: "error" });
    for (const note of population.semantic_notes) items.push({ severity: note.severity });
    for (const _ of population.typing.issues) items.push({ severity: "error" });
    if (population.semantic_error) items.push({ severity: "error" });
    if (population.typing.error) items.push({ severity: "error" });
    populationCounts = countSeverities(items);
  }
  const errors = checker.errors + (populationCounts?.errors ?? 0);
  const warnings = checker.warnings + (populationCounts?.warnings ?? 0);
  const notes = checker.notes + (populationCounts?.notes ?? 0);
  return {
    errors,
    warnings,
    notes,
    total: errors + warnings + notes,
    ok: errors === 0,
    checker,
    population: populationCounts,
  };
}

export async function digestInput(file: InputFile): Promise<FileDigest> {
  const bytes = utf8Bytes(file.text);
  return {
    bytes: bytes.length,
    name: file.name,
    sha256: await sha256Hex(bytes),
  };
}

/** The object the receipt digest covers: everything except receipt_digest and signature. */
export function unsignedReceiptPayload(receipt: Record<string, unknown>): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  for (const key of Object.keys(receipt)) {
    if (key === "receipt_digest" || key === "signature") continue;
    payload[key] = receipt[key];
  }
  return payload;
}

export async function computeReceiptDigest(receipt: Record<string, unknown>): Promise<string> {
  return sha256Hex(canonicalJson(unsignedReceiptPayload(receipt)));
}

/** Build the deterministic browser receipt and attach its SHA-256 receipt_digest. */
export async function buildReceipt(input: ReceiptInput): Promise<Receipt> {
  const findings = normalizeFindings(input.findings);
  const population = input.populationReport ? normalizePopulationReport(input.populationReport) : null;
  const inputs: { schema: FileDigest; population?: FileDigest } = {
    schema: await digestInput(input.schema),
  };
  if (input.population && input.population.text.length > 0) {
    inputs.population = await digestInput(input.population);
  }
  const body = {
    canonicalization: CANONICALIZATION,
    dialect: input.dialect === "1994" ? "10303-11:1994" : null,
    engine: {
      build: input.build.engine.build,
      commit: input.build.engine.commit,
      name: input.build.engine.name,
      version: input.build.engine.version,
    },
    findings,
    inputs,
    options: { dialect: input.dialect },
    population,
    receipt_version: RECEIPT_VERSION,
    summary: summarize(findings, population),
    tool: { name: input.build.tool.name, version: input.build.tool.version },
  };
  const receipt_digest = await sha256Hex(canonicalJson(body));
  return { ...body, receipt_digest };
}

const short = (value: unknown): string => {
  if (typeof value !== "string" || value.length === 0) return "(missing)";
  return value.length > 16 ? `${value.slice(0, 16)}…` : value;
};

function describeFile(value: unknown): string {
  if (!isPlainObject(value)) return "none";
  const sha = typeof value.sha256 === "string" ? short(value.sha256) : "(missing digest)";
  const bytes = typeof value.bytes === "number" ? `${value.bytes} bytes` : "(missing bytes)";
  return `sha256 ${sha} · ${bytes}`;
}

function fileDigestCheck(id: string, label: string, recorded: unknown, current: FileDigest): VerifyCheck {
  if (!isPlainObject(recorded)) {
    return { id, ok: false, detail: `recorded receipt has no ${label} digest; current ${describeFile(current)}` };
  }
  const sameSha = recorded.sha256 === current.sha256;
  const sameBytes = recorded.bytes === current.bytes;
  if (sameSha && sameBytes) {
    return { id, ok: true, detail: `${label} ${describeFile(current)}` };
  }
  const parts: string[] = [];
  if (!sameSha) parts.push(`sha256 recorded ${short(recorded.sha256)} · current ${short(current.sha256)}`);
  if (!sameBytes) parts.push(`bytes recorded ${String(recorded.bytes)} · current ${current.bytes}`);
  return { id, ok: false, detail: `${label} changed — ${parts.join("; ")}` };
}

function jsonCheck(id: string, label: string, recorded: unknown, current: unknown, okDetail: string, mismatchDetail: string): VerifyCheck {
  const ok = canonicalJson(recorded ?? null) === canonicalJson(current ?? null);
  return { id, ok, detail: ok ? okDetail : mismatchDetail };
}

/**
 * Verify a loaded receipt against a freshly built receipt for the current
 * inputs: checks the recorded body against its own digest, the content
 * digests, the findings, the population report and the summary. Signatures
 * are never verified in the browser.
 */
export async function verifyReceipt(recorded: unknown, current: Receipt): Promise<VerifyOutcome> {
  if (!isPlainObject(recorded)) {
    return {
      verified: false,
      signed: false,
      checks: [{ id: "receipt_format", ok: false, detail: "The receipt is not a JSON object." }],
    };
  }
  const rec = recorded;
  const signed = rec.signature !== undefined && rec.signature !== null;
  const checks: VerifyCheck[] = [];

  const formatOk =
    rec.receipt_version === RECEIPT_VERSION &&
    isPlainObject(rec.inputs) &&
    isPlainObject(rec.tool) &&
    isPlainObject(rec.engine);
  checks.push({
    id: "receipt_format",
    ok: formatOk,
    detail: formatOk
      ? `browser receipt version ${RECEIPT_VERSION}`
      : `unsupported receipt shape (expected browser receipt version ${RECEIPT_VERSION})`,
  });

  if (typeof rec.receipt_digest === "string" && rec.receipt_digest.length > 0) {
    const recomputed = await computeReceiptDigest(rec);
    const ok = recomputed === rec.receipt_digest;
    checks.push({
      id: "receipt_digest_integrity",
      ok,
      detail: ok
        ? "the recorded receipt body matches its receipt_digest"
        : `recorded body digests to ${short(recomputed)}, not ${short(rec.receipt_digest)}`,
    });
  } else {
    checks.push({
      id: "receipt_digest_integrity",
      ok: false,
      detail: "the recorded receipt has no receipt_digest",
    });
  }

  const digestMatches = rec.receipt_digest === current.receipt_digest;
  checks.push({
    id: "receipt_digest",
    ok: digestMatches,
    detail: digestMatches
      ? current.receipt_digest
      : `recorded ${short(rec.receipt_digest)} · current ${current.receipt_digest}`,
  });

  const recInputs = isPlainObject(rec.inputs) ? rec.inputs : {};
  checks.push(fileDigestCheck("schema_digest", "schema", recInputs.schema, current.inputs.schema));

  const recordedPopulation = recInputs.population;
  const currentPopulation = current.inputs.population;
  if (!recordedPopulation && !currentPopulation) {
    checks.push({ id: "population_digest", ok: true, detail: "no population in either receipt" });
  } else if (!recordedPopulation || !currentPopulation) {
    checks.push({
      id: "population_digest",
      ok: false,
      detail: `population recorded ${describeFile(recordedPopulation)} · current ${describeFile(currentPopulation)}`,
    });
  } else {
    checks.push(fileDigestCheck("population_digest", "population", recordedPopulation, currentPopulation));
  }

  const dialectOk = canonicalJson(rec.dialect ?? null) === canonicalJson(current.dialect ?? null);
  checks.push({
    id: "dialect",
    ok: dialectOk,
    detail: dialectOk
      ? `dialect ${current.dialect ?? "default (edition 2)"}`
      : `recorded ${String(rec.dialect ?? "default")} · current ${String(current.dialect ?? "default")}`,
  });

  const optionsOk = canonicalJson(rec.options ?? null) === canonicalJson(current.options);
  checks.push({
    id: "options",
    ok: optionsOk,
    detail: optionsOk
      ? `options dialect ${current.options.dialect}`
      : `recorded ${canonicalJson(rec.options ?? null)} · current ${canonicalJson(current.options)}`,
  });

  const recordedFindings = Array.isArray(rec.findings) ? rec.findings : [];
  const findingsOk = canonicalJson(recordedFindings) === canonicalJson(current.findings);
  checks.push({
    id: "findings",
    ok: findingsOk,
    detail: findingsOk
      ? `${current.findings.length} checker ${current.findings.length === 1 ? "finding matches" : "findings match"}`
      : `recorded ${recordedFindings.length} · current ${current.findings.length} checker findings differ`,
  });

  const populationOk = canonicalJson(rec.population ?? null) === canonicalJson(current.population ?? null);
  checks.push({
    id: "population",
    ok: populationOk,
    detail: populationOk
      ? current.population
        ? "population validation and typing results match"
        : "no population results in either receipt"
      : "population validation or typing results differ",
  });

  const summaryOk = canonicalJson(rec.summary ?? null) === canonicalJson(current.summary);
  checks.push({
    id: "summary",
    ok: summaryOk,
    detail: summaryOk
      ? `summary ${current.summary.total} total · ${current.summary.errors} errors · ok=${current.summary.ok}`
      : `recorded ${canonicalJson(rec.summary ?? null)} · current ${canonicalJson(current.summary)}`,
  });

  const engineOk = canonicalJson(rec.engine ?? null) === canonicalJson(current.engine);
  checks.push({
    id: "engine",
    ok: engineOk,
    detail: engineOk
      ? `${current.engine.name} ${current.engine.version} at ${short(current.engine.commit)}`
      : `recorded ${canonicalJson(rec.engine ?? null)} · current ${canonicalJson(current.engine)}`,
  });

  const toolOk = canonicalJson(rec.tool ?? null) === canonicalJson(current.tool);
  checks.push({
    id: "tool",
    ok: toolOk,
    detail: toolOk
      ? `${current.tool.name} ${current.tool.version}`
      : `recorded ${canonicalJson(rec.tool ?? null)} · current ${canonicalJson(current.tool)}`,
  });

  checks.push({
    id: "signature",
    ok: !signed,
    detail: signed
      ? "Ed25519 signature present — the browser checks digests only; verify it with expressir verify-receipt --verify-signature"
      : "unsigned (browser receipts carry no signature)",
  });

  return { verified: checks.every((check) => check.ok), signed, checks };
}
