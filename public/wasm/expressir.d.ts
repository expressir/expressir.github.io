/* tslint:disable */
/* eslint-disable */

export function attach_remarks(wire_json: string, source: string, annotations: boolean): string;

export function check(wire_json: string, dialect?: string | null): string;

export function concat_schema(repository_wire: string, root_id: string): string;

export function coverage(wire_json: string, skip_types_json: string): string;

export function diff_population(base: string, revised: string): string;

export function document_parse(xml: string): string;

export function eval_builtin(name: string, arguments_json: string): string;

export function eval_call(schema_json: string, name: string, arguments_json: string): string;

export function eval_expression(expression_json: string, variables_json: string): string;

export function eval_population_check(schema_json: string, population_json: string): string;

export function eval_rules_check(schema_json: string, population_json: string): string;

export function flatten_schema(repository_wire: string, root_id: string, longform_name: string): string;

export function format(wire_json: string, no_remarks: boolean): string;

export function interface_dot(repository_json: string, root_schema: number, options_json?: string | null): string;

export function json_schema(schema_json: string): string;

export function lsp_inventory(source: string): string;

export function lsp_rename_edits(source: string, path: string): string;

export function lsp_symbols(source: string): string;

export function owl(schema_json: string, base_iri?: string | null): string;

export function parse_population(source: string): string;

export function parse_population_recovering(source: string): string;

export function parse_schema(source: string): string;

export function population_wire_json(source: string): string;

export function resolve(wire_json: string): string;

export function round_trip_population(source: string): string;

export function scan_ascii(source: string, check_remarks: boolean): string;

export function scan_remarks(source: string, annotations: boolean): string;

export function schema_compare(base_json: string, revised_json: string): string;

export function schema_patch(base_json: string, deltas_json: string): string;

export function type_population(schema_wire: string, schema_index: number, source: string): string;

export function uos_parse(xml: string, schema_json: string): string;

export function uos_xml(population_json: string, schema_json: string, options_json: string): string;

export function validate_population(entities_json: string, source: string): string;

export function validate_population_semantic(schema_wire: string, schema_index: number, source: string): string;

export function wire_schema(source: string): string;

export function xref(schema_source: string, population_source: string): string;

export function xsd_xml(schema_json: string): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly attach_remarks: (a: number, b: number, c: number, d: number, e: number) => [number, number, number, number];
    readonly check: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly concat_schema: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly coverage: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly diff_population: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly document_parse: (a: number, b: number) => [number, number, number, number];
    readonly eval_builtin: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly eval_call: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number, number];
    readonly eval_expression: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly eval_population_check: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly eval_rules_check: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly expr_attach_remarks: (a: number, b: number, c: number) => number;
    readonly expr_check: (a: number, b: number) => number;
    readonly expr_concat_schema: (a: number, b: number) => number;
    readonly expr_coverage: (a: number, b: number) => number;
    readonly expr_diff_population: (a: number, b: number) => number;
    readonly expr_document_parse: (a: number) => number;
    readonly expr_eval_builtin: (a: number, b: number) => number;
    readonly expr_eval_call: (a: number, b: number, c: number) => number;
    readonly expr_eval_expression: (a: number, b: number) => number;
    readonly expr_eval_population_check: (a: number, b: number) => number;
    readonly expr_eval_rules_check: (a: number, b: number) => number;
    readonly expr_flatten_schema: (a: number, b: number, c: number) => number;
    readonly expr_format: (a: number, b: number) => number;
    readonly expr_interface_dot: (a: number, b: number, c: number) => number;
    readonly expr_json_schema: (a: number) => number;
    readonly expr_last_error: () => number;
    readonly expr_lsp_inventory: (a: number) => number;
    readonly expr_lsp_rename_edits: (a: number, b: number) => number;
    readonly expr_lsp_symbols: (a: number) => number;
    readonly expr_owl: (a: number, b: number) => number;
    readonly expr_parse_population: (a: number) => number;
    readonly expr_parse_population_recovering: (a: number) => number;
    readonly expr_parse_schema: (a: number) => number;
    readonly expr_population_json: (a: number) => number;
    readonly expr_resolve: (a: number) => number;
    readonly expr_round_trip_population: (a: number) => number;
    readonly expr_scan_ascii: (a: number, b: number) => number;
    readonly expr_scan_remarks: (a: number, b: number) => number;
    readonly expr_schema_compare: (a: number, b: number) => number;
    readonly expr_schema_patch: (a: number, b: number) => number;
    readonly expr_session_apply_edit: (a: number, b: number, c: number, d: number) => number;
    readonly expr_session_free: (a: number) => void;
    readonly expr_session_new: (a: number) => number;
    readonly expr_session_wire: (a: number) => number;
    readonly expr_string_free: (a: number) => void;
    readonly expr_type_population: (a: number, b: number, c: number) => number;
    readonly expr_uos_parse: (a: number, b: number) => number;
    readonly expr_uos_xml: (a: number, b: number, c: number) => number;
    readonly expr_validate_population: (a: number, b: number) => number;
    readonly expr_validate_population_semantic: (a: number, b: number, c: number) => number;
    readonly expr_version: () => number;
    readonly expr_xref: (a: number, b: number) => number;
    readonly expr_xsd_xml: (a: number) => number;
    readonly flatten_schema: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number, number];
    readonly format: (a: number, b: number, c: number) => [number, number, number, number];
    readonly interface_dot: (a: number, b: number, c: number, d: number, e: number) => [number, number, number, number];
    readonly json_schema: (a: number, b: number) => [number, number, number, number];
    readonly lsp_inventory: (a: number, b: number) => [number, number, number, number];
    readonly lsp_rename_edits: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly lsp_symbols: (a: number, b: number) => [number, number, number, number];
    readonly owl: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly parse_population: (a: number, b: number) => [number, number, number, number];
    readonly parse_population_recovering: (a: number, b: number) => [number, number, number, number];
    readonly parse_schema: (a: number, b: number) => [number, number, number, number];
    readonly population_wire_json: (a: number, b: number) => [number, number, number, number];
    readonly resolve: (a: number, b: number) => [number, number, number, number];
    readonly round_trip_population: (a: number, b: number) => [number, number, number, number];
    readonly scan_ascii: (a: number, b: number, c: number) => [number, number, number, number];
    readonly scan_remarks: (a: number, b: number, c: number) => [number, number, number, number];
    readonly schema_compare: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly schema_patch: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly type_population: (a: number, b: number, c: number, d: number, e: number) => [number, number, number, number];
    readonly uos_parse: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly uos_xml: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number, number];
    readonly validate_population: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly validate_population_semantic: (a: number, b: number, c: number, d: number, e: number) => [number, number, number, number];
    readonly wire_schema: (a: number, b: number) => [number, number, number, number];
    readonly xref: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly xsd_xml: (a: number, b: number) => [number, number, number, number];
    readonly parsanol_c_last_error: () => number;
    readonly parsanol_c_last_failure: () => number;
    readonly parsanol_c_parse: (a: bigint, b: number, c: number, d: number) => number;
    readonly parsanol_c_parse_len: (a: bigint, b: number, c: number, d: number, e: number) => number;
    readonly parsanol_c_register: (a: number) => bigint;
    readonly parsanol_c_release: (a: bigint) => void;
    readonly parsanol_c_shutdown_parser_worker: () => void;
    readonly parsanol_c_vm_session_new: (a: number) => bigint;
    readonly parsanol_c_vm_session_parse: (a: bigint, b: number, c: number, d: bigint, e: bigint, f: bigint, g: number, h: number) => number;
    readonly parsanol_c_vm_session_release: (a: bigint) => number;
    readonly parsanol_c_vm_session_stats: (a: bigint, b: number, c: number) => number;
    readonly parsanol_grammar_atom_count: (a: number) => number;
    readonly parsanol_grammar_free: (a: number) => void;
    readonly parsanol_grammar_new: (a: number) => number;
    readonly parsanol_grammar_new_with_error: (a: number, b: number) => number;
    readonly parsanol_grammar_root: (a: number) => number;
    readonly parsanol_mask_advance_into: (a: number, b: number, c: number, d: number, e: number, f: number) => number;
    readonly parsanol_mask_free: (a: number) => void;
    readonly parsanol_mask_open: (a: number, b: number, c: number) => number;
    readonly parsanol_mask_step: (a: number, b: number, c: number, d: number, e: number) => number;
    readonly parsanol_mask_step_into: (a: number, b: number, c: number, d: number, e: number, f: number) => number;
    readonly parsanol_parg_apply_bindings: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_artifact_envelope_json: (a: number) => number;
    readonly parsanol_parg_artifact_free: (a: number) => void;
    readonly parsanol_parg_artifact_load: (a: number, b: number) => number;
    readonly parsanol_parg_artifact_parse_and_bind: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_artifact_parse_recovering: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_artifact_parse_with_compatibility: (a: number, b: number, c: number, d: number) => number;
    readonly parsanol_parg_artifact_prepare: (a: number, b: number) => number;
    readonly parsanol_parg_artifact_small_envelope_json: (a: number) => number;
    readonly parsanol_parg_binary_free: (a: number, b: number) => void;
    readonly parsanol_parg_canonical_json: (a: number) => number;
    readonly parsanol_parg_canonical_sha256: (a: number) => number;
    readonly parsanol_parg_error: (a: number, b: number) => number;
    readonly parsanol_parg_error_prepared: (a: number, b: number) => number;
    readonly parsanol_parg_export: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_export_text: (a: number, b: number) => number;
    readonly parsanol_parg_free: (a: number) => void;
    readonly parsanol_parg_generate: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_grammar_free: (a: number) => void;
    readonly parsanol_parg_grammar_prepare: (a: number) => number;
    readonly parsanol_parg_pack: (a: number, b: number) => number;
    readonly parsanol_parg_parse: (a: number, b: number) => number;
    readonly parsanol_parg_parse_and_bind: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_parse_binary: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_parse_prepared: (a: number, b: number) => number;
    readonly parsanol_parg_parse_prepared_binary: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_parse_recovering: (a: number, b: number, c: number) => number;
    readonly parsanol_parg_parse_with_compatibility: (a: number, b: number, c: number, d: number) => number;
    readonly parsanol_parg_parse_with_reporter: (a: number, b: number, c: number, d: number, e: number) => number;
    readonly parsanol_parg_render_templates: (a: number, b: number) => number;
    readonly parsanol_parse: (a: number, b: number, c: number) => number;
    readonly parsanol_parse_end_pos: (a: number, b: number) => number;
    readonly parsanol_parse_simple: (a: number, b: number) => number;
    readonly parsanol_result_ast_json: (a: number) => number;
    readonly parsanol_result_end_pos: (a: number) => number;
    readonly parsanol_result_error: (a: number) => number;
    readonly parsanol_result_free: (a: number) => void;
    readonly parsanol_result_success: (a: number) => number;
    readonly parsanol_version: () => number;
    readonly parsanol_string_free: (a: number) => void;
    readonly parsanol_parg_pack_free: (a: number, b: number) => void;
    readonly __wbindgen_exn_store: (a: number) => void;
    readonly __externref_table_alloc: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
