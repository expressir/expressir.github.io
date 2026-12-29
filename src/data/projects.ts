// Single source of truth for the Expressir software ecosystem.
export interface Project {
  name: string;
  version: string;
  description: string;
  github: string;
  docs?: string;
  featured: boolean;
  category: string;
}

export const projects: Project[] = [
  {
    name: 'expressir-rs',
    version: 'v0.1.87',
    description: 'Rust core for Expressir: the EXPRESS (ISO 10303-11) and ISO 10303-21 engine — parse, attach remarks, format, check, populations — with compiled PARG grammars and an incremental session API.',
    github: 'https://github.com/expressir/expressir-rs',
    docs: 'https://github.com/expressir/expressir-rs#readme',
    featured: true,
    category: 'Core',
  },
  {
    name: 'expressir',
    version: '2.5.39',
    description: 'The Ruby gem on the native engine: 12 prebuilt platform gems for Ruby 3.2–4.1, the formatter, remark preservation, checks, dialect awareness, LSP, Part 21, and compiled schema sets.',
    github: 'https://github.com/expressir/expressir',
    docs: 'https://github.com/expressir/expressir#readme',
    featured: true,
    category: 'Runtime',
  },
  {
    name: 'expressir-ts',
    version: '',
    description: 'TypeScript/wasm runtime: the vendored expressir-rs build as @expressir/expressir for browsers and Node.',
    github: 'https://github.com/expressir/expressir-ts',
    featured: true,
    category: 'Runtime',
  },
  {
    name: 'expressir-py',
    version: '',
    description: 'Python runtime over the stable C ABI (the expr_* family), with prebuilt wheels.',
    github: 'https://github.com/expressir/expressir-py',
    docs: 'https://github.com/expressir/expressir-py#readme',
    featured: true,
    category: 'Runtime',
  },
  {
    name: 'expressir-java',
    version: '',
    description: 'Generated Java parser for EXPRESS (ISO 10303-11).',
    github: 'https://github.com/expressir/expressir-java',
    featured: false,
    category: 'Extended',
  },
  {
    name: 'expressir-grammar',
    version: '',
    description: 'The EXPRESS (ISO 10303-11) grammar as a parsanol grammar, with its corpora and compiled artifacts.',
    github: 'https://github.com/expressir/expressir-grammar',
    featured: false,
    category: 'Extended',
  },
  {
    name: 'expressir.github.io',
    version: '',
    description: 'This website: the expressir.org site source.',
    github: 'https://github.com/expressir/expressir.github.io',
    featured: false,
    category: 'Extended',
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
  }));

export interface Feature {
  icon: string;
  title: string;
  description: string;
}

export const features: Feature[] = [
  {
    icon: '🧩',
    title: 'One core, every language',
    description: 'A single Rust engine ships as a native lib, a stable C ABI, wasm, a Ruby gem, and Python wheels — nobody reimplements EXPRESS.',
  },
  {
    icon: '📐',
    title: 'Compiled PARG grammars',
    description: 'The EXPRESS and ISO 10303-21 grammars ship as checksummed parsanol artifacts whose trees are pinned byte-for-byte across lanes.',
  },
  {
    icon: '💬',
    title: 'Remark preservation',
    description: 'Tagged and untagged remarks attach to model elements and round-trip through the formatter.',
  },
  {
    icon: '✅',
    title: 'Checks and dialects',
    description: 'Static checks with eengine note ids, edition-2 dialect awareness, and a conformance corpus ship with the engine.',
  },
  {
    icon: '📦',
    title: 'Part 21 populations',
    description: 'ISO 10303-21 exchange structures parse to an entity inventory and validate against a schema inventory.',
  },
  {
    icon: '⚡',
    title: 'Incremental edits',
    description: 'An incremental session re-parses only what an edit invalidated, with wire output identical to a full parse.',
  },
];
