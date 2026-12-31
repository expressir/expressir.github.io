// Examples for the browser validator (/validate/), imported by both the page
// markup (initial textarea content) and the client script (example selector).

export type ValidationDialect = "" | "1994";

export interface ValidationExample {
  id: string;
  label: string;
  schema: string;
  population: string;
  dialect: ValidationDialect;
}

const DEMO_SCHEMA = `SCHEMA demo;

ENTITY part;
  name : STRING;
END_ENTITY;

ENTITY assembly;
  name : STRING;
END_ENTITY;

END_SCHEMA;
`;

const CLEAN_SCHEMA = `SCHEMA geometry;

ENTITY point;
  x, y : REAL;
END_ENTITY;

ENTITY circle
  SUBTYPE OF (point);
  radius : REAL;
END_ENTITY;

END_SCHEMA;
`;

const FINDINGS_SCHEMA = `SCHEMA demo;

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
`;

const VALID_POPULATION = `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('Expressir validator'),'2;1');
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
FILE_DESCRIPTION(('Expressir validator'),'2;1');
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

export const VALIDATION_EXAMPLES: ValidationExample[] = [
  {
    id: "population-invalid",
    label: "Schema + population with an unknown entity",
    schema: DEMO_SCHEMA,
    population: UNKNOWN_ENTITY_POPULATION,
    dialect: "",
  },
  {
    id: "population-valid",
    label: "Schema + valid population",
    schema: DEMO_SCHEMA,
    population: VALID_POPULATION,
    dialect: "",
  },
  {
    id: "findings",
    label: "Schema with checker findings",
    schema: FINDINGS_SCHEMA,
    population: "",
    dialect: "",
  },
  {
    id: "dialect-1994",
    label: "Edition-2 constructs under dialect 1994",
    schema: FINDINGS_SCHEMA,
    population: "",
    dialect: "1994",
  },
  {
    id: "clean",
    label: "Clean schema (no findings)",
    schema: CLEAN_SCHEMA,
    population: "",
    dialect: "",
  },
];

export const DEFAULT_VALIDATION_EXAMPLE = VALIDATION_EXAMPLES[0];

export function validationExampleById(id: string): ValidationExample {
  return VALIDATION_EXAMPLES.find((example) => example.id === id) ?? DEFAULT_VALIDATION_EXAMPLE;
}
