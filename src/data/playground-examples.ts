// Examples for the playground, imported by both the page markup
// (initial textarea content, server-rendered) and the client script
// (per-action "Load example").

export type Mode = "schema" | "p21";
export type SchemaAction = "parse" | "format" | "check" | "export" | "remarks";
export type PopulationAction = "inventory" | "validate";
export type Action = SchemaAction | PopulationAction;

export interface Example {
  /** Short label shown in the options bar. */
  label: string;
  /** EXPRESS schema source for schema actions; population source for p21 actions. */
  source: string;
  /** Companion EXPRESS schema used by population validation. */
  schema?: string;
}

export const ACTIONS_BY_MODE: Record<Mode, readonly Action[]> = {
  schema: ["parse", "format", "check", "export", "remarks"],
  p21: ["inventory", "validate"],
};

export const DEMO_SCHEMA = `SCHEMA demo;

ENTITY part;
  name : STRING;
END_ENTITY;

ENTITY assembly;
  name : STRING;
END_ENTITY;

END_SCHEMA;
`;

const DEMO_POPULATION = `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('Expressir playground'),'2;1');
FILE_NAME('demo.p21','2026-12-29T00:00:00',(''),(''),'','','');
FILE_SCHEMA(('DEMO'));
ENDSEC;
DATA;
#1=PART('demo');
#2=ASSEMBLY('root');
#3=PART('wheel');
ENDSEC;
END-ISO-10303-21;`;

const UNKNOWN_ENTITY_POPULATION = `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('Expressir playground'),'2;1');
FILE_NAME('demo.p21','2026-12-29T00:00:00',(''),(''),'','','');
FILE_SCHEMA(('DEMO'));
ENDSEC;
DATA;
#1=PART('demo');
#2=ASSEMBLY('root');
#3=PART('wheel');
#4=WIDGET('mystery');
ENDSEC;
END-ISO-10303-21;`;

export const EXAMPLES: Record<Action, Example> = {
  parse: {
    label: "Geometry schema with a subtype",
    source: `SCHEMA geometry;

ENTITY point;
  x, y : REAL;
END_ENTITY;

ENTITY circle
  SUBTYPE OF (point);
  radius : REAL;
END_ENTITY;

END_SCHEMA;
`,
  },
  format: {
    label: "Schema with a tagged remark",
    source: `SCHEMA demo;

ENTITY part;
  name : STRING;
  (*"demo.part" the identity *)
  parent : part;
WHERE
  wr1 : SIZEOF(name) > 0;
END_ENTITY;

END_SCHEMA;
`,
  },
  check: {
    label: "Duplicate declaration, unresolved reference, edition-2 constructs",
    source: `SCHEMA demo;

TYPE label = EXTENSIBLE GENERIC_ENTITY SELECT (a, b);
END_TYPE;

ENTITY part;
  name : label;
  parent : ghost;
WHERE
  wr1 : TYPEOF(name) <> 'UNKNOWN_SCHEMA.THING';
END_ENTITY;

ENTITY part;
  size : REAL;
END_ENTITY;

ENTITY a;
END_ENTITY;

ENTITY b;
END_ENTITY;

SUBTYPE_CONSTRAINT sc FOR part;
  ABSTRACT SUPERTYPE;
END_SUBTYPE_CONSTRAINT;

END_SCHEMA;
`,
  },
  export: {
    label: "Two schemas: geometry (enum, subtype) and survey (select)",
    source: `SCHEMA geometry;

TYPE color = ENUMERATION OF (red, green, blue);
END_TYPE;

ENTITY point;
  x, y : REAL;
END_ENTITY;

ENTITY circle
  SUBTYPE OF (point);
  radius : REAL;
  shade : color;
END_ENTITY;

END_SCHEMA;

SCHEMA survey;

TYPE target = SELECT (marker, station);
END_TYPE;

ENTITY marker;
  label : STRING;
  east, north : REAL;
END_ENTITY;

ENTITY station;
  code : STRING;
  elevation : REAL;
END_ENTITY;

END_SCHEMA;
`,
  },
  remarks: {
    label: "Plain, tail, tagged, and EXPRESSdoc remarks",
    source: `SCHEMA demo;

(* A plain block remark. *)
ENTITY part;
  name : STRING; -- the display name
  (*"demo.part" the identity *)
  (** "wheels.count" number of wheels on the part *)
  wheels : INTEGER;
  --- "demo.tail" a tail annotation
  parent : part;
END_ENTITY;

END_SCHEMA;
`,
  },
  inventory: {
    label: "Population with three records",
    source: DEMO_POPULATION,
    schema: DEMO_SCHEMA,
  },
  validate: {
    label: "Population with an unknown entity",
    source: UNKNOWN_ENTITY_POPULATION,
    schema: DEMO_SCHEMA,
  },
};
