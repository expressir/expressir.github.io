// Single source of truth for the Expressir software ecosystem.
export interface Project {
  name: string;
  version: string;
  description: string;
  github: string;
  docs?: string;
  featured: boolean;
  category: string;
  // The runtime tier shown on the project cards and in the Software menu.
  runtime: string;
  // The isometric cube colour: the teal root is the engine (expressir-rs),
  // the four tinted cubes are the runtimes, as in the logo mark.
  cube: string;
}

export const projects: Project[] = [
  {
    name: 'expressir-rs',
    version: 'v2.5.36',
    description: 'Rust core for Expressir: the EXPRESS (ISO 10303-11) and ISO 10303-21 engine — parse, attach remarks, format, check, populations — with compiled PARG grammars and an incremental session API.',
    github: 'https://github.com/expressir/expressir-rs',
    docs: 'https://github.com/expressir/expressir-rs#readme',
    featured: true,
    category: 'Core',
    runtime: 'Rust core',
    cube: '#66c4ab',
  },
  {
    name: 'expressir',
    version: '2.5.50',
    description: 'The Ruby gem on the native engine: 12 prebuilt platform gems for Ruby 3.2–4.1, the formatter, remark preservation, checks, dialect awareness, LSP, Part 21, compiled schema sets, a stdio MCP server, SARIF output and validation receipts.',
    github: 'https://github.com/expressir/expressir',
    docs: 'https://github.com/expressir/expressir#readme',
    featured: true,
    category: 'Runtime',
    runtime: 'Ruby gem',
    cube: '#e48d67',
  },
  {
    name: 'expressir-ts',
    version: '2.5.24',
    description: 'TypeScript/wasm runtime: the vendored expressir-rs build as @expressir/expressir for browsers and Node.',
    github: 'https://github.com/expressir/expressir-ts',
    featured: true,
    category: 'Runtime',
    runtime: 'TypeScript / wasm',
    cube: '#5b9cd4',
  },
  {
    name: 'expressir-py',
    version: '2.5.26',
    description: 'Python runtime over the stable C ABI (the expr_* family), with prebuilt wheels.',
    github: 'https://github.com/expressir/expressir-py',
    docs: 'https://github.com/expressir/expressir-py#readme',
    featured: true,
    category: 'Runtime',
    runtime: 'Python · C ABI',
    cube: '#bcd6f0',
  },
  {
    name: 'expressir-java',
    version: '',
    description: 'Generated Java parser for EXPRESS (ISO 10303-11).',
    github: 'https://github.com/expressir/expressir-java',
    featured: false,
    category: 'Extended',
    runtime: 'Java parser',
    cube: '#a4d9cc',
  },
  {
    name: 'expressir-grammar',
    version: '',
    description: 'The EXPRESS (ISO 10303-11) grammar as a parsanol grammar, with its corpora and compiled artifacts.',
    github: 'https://github.com/expressir/expressir-grammar',
    featured: false,
    category: 'Extended',
    runtime: 'Parsanol grammar',
    cube: '#2f75b9',
  },
  {
    name: 'expressir.github.io',
    version: '',
    description: 'This website: the expressir.org site source.',
    github: 'https://github.com/expressir/expressir.github.io',
    featured: false,
    category: 'Extended',
    runtime: 'Website',
    cube: '#7c8db0',
  },
];

export const premierProjects = projects.filter((p) => p.featured);
export const extendedProjects = projects.filter(
  (p) => !p.featured && p.category === 'Extended',
);

// Nav items for the Software dropdown, sorted alphabetically.
export const softwareNavItems = [...projects]
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((p) => ({
    text: p.name,
    link: p.docs || p.github,
    runtime: p.runtime,
    cube: p.cube,
    category: p.category,
  }));

export interface Feature {
  icon: string;
  title: string;
  description: string;
}

export const features: Feature[] = [
  {
    icon: 'core',
    title: 'One core, every language',
    description: 'A single Rust engine ships as a native lib, a stable C ABI, wasm, a Ruby gem, and Python wheels — nobody reimplements EXPRESS.',
  },
  {
    icon: 'grammar',
    title: 'Compiled PARG grammars',
    description: 'The EXPRESS and ISO 10303-21 grammars ship as checksummed parsanol artifacts whose trees are pinned byte-for-byte across lanes.',
  },
  {
    icon: 'remark',
    title: 'Remark preservation',
    description: 'Tagged and untagged remarks attach to model elements and round-trip through the formatter.',
  },
  {
    icon: 'check',
    title: 'Checks and dialects',
    description: 'Static checks with eengine note ids, edition-2 dialect awareness, and a conformance corpus ship with the engine.',
  },
  {
    icon: 'p21',
    title: 'Part 21 populations',
    description: 'ISO 10303-21 exchange structures parse to an entity inventory and validate against a schema inventory.',
  },
  {
    icon: 'incremental',
    title: 'Incremental edits',
    description: 'An incremental session re-parses only what an edit invalidated, with wire output identical to a full parse.',
  },
];
