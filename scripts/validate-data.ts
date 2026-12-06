import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

const DATA_DIR = path.resolve(process.cwd(), "data");

const isoDateSchema = z
  .string()
  .trim()
  .refine(
    (value) => {
      const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      if (dateOnlyMatch) {
        const year = Number(dateOnlyMatch[1]);
        const month = Number(dateOnlyMatch[2]);
        const day = Number(dateOnlyMatch[3]);
        const parsed = new Date(Date.UTC(year, month - 1, day));
        return (
          parsed.getUTCFullYear() === year &&
          parsed.getUTCMonth() === month - 1 &&
          parsed.getUTCDate() === day
        );
      }

      const isoDatetimeMatch =
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(
          value,
        );
      return isoDatetimeMatch && Number.isFinite(Date.parse(value));
    },
    { message: "Expected valid ISO-8601 date (YYYY-MM-DD) or datetime string" },
  );

const nonEmptyString = z.string().trim().min(1, "String must be non-empty");

const bilingualTextSchema = z.object({
  fr: nonEmptyString,
  en: nonEmptyString,
});

const dataSourceSchema = z.object({
  id: nonEmptyString,
  label: bilingualTextSchema,
  url: z.string().url().optional(),
  documentRef: nonEmptyString.optional(),
});

const datasetStatusSchema = z.enum([
  "seed",
  "preliminary",
  "official",
  "awaiting_publication",
]);

const datasetKeySchema = z.enum([
  "geography",
  "parties",
  "lists2027",
  "assembly",
]);

const electionTypeSchema = z.enum(["legislative", "municipal"]);

const metaSchema = z.object({
  schemaVersion: nonEmptyString,
  project: z.object({
    name: nonEmptyString,
    domain: nonEmptyString,
    organization: nonEmptyString,
    repository: nonEmptyString,
    tagline: bilingualTextSchema,
  }),
  election: z.object({
    date: isoDateSchema,
    candidateListsExpectedDate: isoDateSchema,
    scope: z.array(electionTypeSchema).min(1),
    excludedScopeNote: bilingualTextSchema,
    neutralityNotice: bilingualTextSchema,
  }),
  offline: z.object({
    staticExport: z.boolean(),
    estimatedInitialPayloadKb: z.number().positive(),
    note: bilingualTextSchema,
  }),
  datasets: z
    .array(
      z.object({
        key: datasetKeySchema,
        file: nonEmptyString,
        title: bilingualTextSchema,
        status: datasetStatusSchema,
        updatedAt: isoDateSchema,
        source: dataSourceSchema,
        coverageNote: bilingualTextSchema,
      }),
    )
    .min(4),
});

const geographySchema = z.object({
  updatedAt: isoDateSchema,
  source: dataSourceSchema,
  coverage: z.object({
    regionsTotal: z.number().int().positive(),
    regionsIncluded: z.number().int().nonnegative(),
    departmentsTotal: z.number().int().positive(),
    departmentsIncluded: z.number().int().nonnegative(),
    constituenciesIncluded: z.number().int().nonnegative(),
    municipalitiesIncluded: z.number().int().nonnegative(),
    note: bilingualTextSchema,
  }),
  regions: z
    .array(
      z.object({
        id: nonEmptyString,
        code: nonEmptyString,
        name: bilingualTextSchema,
        capital: nonEmptyString,
        assemblySeats: z.number().int().positive(),
      }),
    )
    .min(1),
  departments: z
    .array(
      z.object({
        id: nonEmptyString,
        regionId: nonEmptyString,
        name: bilingualTextSchema,
        capital: nonEmptyString,
      }),
    )
    .min(1),
  constituencies: z
    .array(
      z.object({
        id: nonEmptyString,
        regionId: nonEmptyString,
        departmentIds: z.array(nonEmptyString).min(1),
        name: bilingualTextSchema,
        seats: z.number().int().positive(),
        notes: bilingualTextSchema.optional(),
      }),
    )
    .min(1),
  municipalities: z
    .array(
      z.object({
        id: nonEmptyString,
        regionId: nonEmptyString,
        departmentId: nonEmptyString,
        name: bilingualTextSchema,
        councilSeats: z.number().int().positive(),
        kind: z.enum(["commune", "commune_arrondissement"]),
      }),
    )
    .min(1),
});

const partiesSchema = z.object({
  updatedAt: isoDateSchema,
  source: dataSourceSchema,
  parties: z
    .array(
      z.object({
        id: nonEmptyString,
        acronym: bilingualTextSchema,
        name: bilingualTextSchema,
        accentColor: z
          .string()
          .regex(/^#[0-9a-fA-F]{6}$/, "Expected 6-digit hex color"),
        notes: bilingualTextSchema.optional(),
      }),
    )
    .min(1),
});

const lists2027Schema = z.object({
  updatedAt: isoDateSchema,
  source: dataSourceSchema,
  electionDate: isoDateSchema,
  expectedOfficialReleaseDate: isoDateSchema,
  publicationStatus: z.enum([
    "awaiting_dec9_publication",
    "provisional",
    "official",
  ]),
  statusNote: bilingualTextSchema,
  lists: z.array(
    z.object({
      id: nonEmptyString,
      electionType: electionTypeSchema,
      partyId: nonEmptyString,
      regionId: nonEmptyString,
      departmentId: nonEmptyString,
      constituencyId: nonEmptyString.optional(),
      municipalityId: nonEmptyString.optional(),
      status: z.enum([
        "pending_dec9_publication",
        "published_provisional",
        "published_final",
        "rejected",
      ]),
      listTitle: bilingualTextSchema,
      candidates: z
        .array(
          z.object({
            order: z.number().int().positive(),
            fullName: nonEmptyString,
            role: z.enum(["titular", "alternate", "councillor"]),
          }),
        )
        .min(1),
      sourceRef: nonEmptyString.optional(),
    }),
  ),
});

const partySeatSchema = z.object({
  partyId: nonEmptyString,
  seats: z.number().int().nonnegative(),
  note: bilingualTextSchema.optional(),
});

const assemblySchema = z.object({
  updatedAt: isoDateSchema,
  source: dataSourceSchema,
  totalSeats: z.literal(180),
  chamberName: bilingualTextSchema,
  excludedChamberNote: bilingualTextSchema,
  outgoingTerm: z.object({
    label: bilingualTextSchema,
    electionDate: isoDateSchema,
    status: datasetStatusSchema,
    source: dataSourceSchema,
    updatedAt: isoDateSchema,
    partySeats: z.array(partySeatSchema).min(1),
  }),
  election2027: z.object({
    electionDate: isoDateSchema,
    status: z.enum(["pre_election", "provisional", "official"]),
    resultsAvailable: z.boolean(),
    totalSeats: z.literal(180),
    statusNote: bilingualTextSchema,
    source: dataSourceSchema,
    updatedAt: isoDateSchema,
    partySeats: z.array(partySeatSchema),
  }),
});

function readJson(filename: string): unknown {
  const fullPath = path.join(DATA_DIR, filename);
  const raw = fs.readFileSync(fullPath, "utf8");
  return JSON.parse(raw);
}

function collectUniqueErrors(
  label: string,
  items: string[],
  errors: string[],
): Set<string> {
  const seen = new Set<string>();
  for (const id of items) {
    if (seen.has(id)) {
      errors.push(`Duplicate ${label}: "${id}"`);
    }
    seen.add(id);
  }
  return seen;
}

function main() {
  const errors: string[] = [];

  const meta = metaSchema.parse(readJson("meta.json"));
  const geography = geographySchema.parse(readJson("geography.json"));
  const parties = partiesSchema.parse(readJson("parties.json"));
  const lists2027 = lists2027Schema.parse(readJson("lists-2027.json"));
  const assembly = assemblySchema.parse(readJson("assembly.json"));

  // Unique ID checks
  const datasetKeys = collectUniqueErrors(
    "meta.datasets.key",
    meta.datasets.map((d) => d.key),
    errors,
  );
  for (const expectedKey of ["geography", "parties", "lists2027", "assembly"]) {
    if (!datasetKeys.has(expectedKey)) {
      errors.push(`meta.json missing dataset entry for "${expectedKey}"`);
    }
  }
  for (const ds of meta.datasets) {
    const targetPath = path.resolve(process.cwd(), ds.file);
    if (!fs.existsSync(targetPath)) {
      errors.push(`meta.json references missing file "${ds.file}"`);
    }
  }

  const datasetUpdatedAtByKey: Record<string, string> = {
    geography: geography.updatedAt,
    parties: parties.updatedAt,
    lists2027: lists2027.updatedAt,
    assembly: assembly.updatedAt,
  };
  for (const ds of meta.datasets) {
    const expectedUpdatedAt = datasetUpdatedAtByKey[ds.key];
    if (expectedUpdatedAt && ds.updatedAt !== expectedUpdatedAt) {
      errors.push(
        `meta.datasets["${ds.key}"].updatedAt (${ds.updatedAt}) does not match ${ds.file} updatedAt (${expectedUpdatedAt})`,
      );
    }
  }

  const regionIds = collectUniqueErrors(
    "region.id",
    geography.regions.map((r) => r.id),
    errors,
  );
  collectUniqueErrors(
    "region.code",
    geography.regions.map((r) => r.code),
    errors,
  );
  const departmentMap = new Map<string, string>();
  collectUniqueErrors(
    "department.id",
    geography.departments.map((d) => d.id),
    errors,
  );
  for (const dept of geography.departments) {
    departmentMap.set(dept.id, dept.regionId);
    if (!regionIds.has(dept.regionId)) {
      errors.push(
        `Department "${dept.id}" references unknown regionId "${dept.regionId}"`,
      );
    }
  }

  const constituencyMap = new Map<
    string,
    { regionId: string; departmentIds: string[] }
  >();
  collectUniqueErrors(
    "constituency.id",
    geography.constituencies.map((c) => c.id),
    errors,
  );
  for (const con of geography.constituencies) {
    constituencyMap.set(con.id, {
      regionId: con.regionId,
      departmentIds: con.departmentIds,
    });
    if (!regionIds.has(con.regionId)) {
      errors.push(
        `Constituency "${con.id}" references unknown regionId "${con.regionId}"`,
      );
    }
    for (const deptId of con.departmentIds) {
      const deptRegion = departmentMap.get(deptId);
      if (!deptRegion) {
        errors.push(
          `Constituency "${con.id}" references unknown departmentId "${deptId}"`,
        );
      } else if (deptRegion !== con.regionId) {
        errors.push(
          `Constituency "${con.id}" (region "${con.regionId}") links department "${deptId}" in region "${deptRegion}"`,
        );
      }
    }
  }

  const municipalityMap = new Map<
    string,
    { regionId: string; departmentId: string }
  >();
  collectUniqueErrors(
    "municipality.id",
    geography.municipalities.map((m) => m.id),
    errors,
  );
  for (const mun of geography.municipalities) {
    municipalityMap.set(mun.id, {
      regionId: mun.regionId,
      departmentId: mun.departmentId,
    });
    if (!regionIds.has(mun.regionId)) {
      errors.push(
        `Municipality "${mun.id}" references unknown regionId "${mun.regionId}"`,
      );
    }
    const deptRegion = departmentMap.get(mun.departmentId);
    if (!deptRegion) {
      errors.push(
        `Municipality "${mun.id}" references unknown departmentId "${mun.departmentId}"`,
      );
    } else if (deptRegion !== mun.regionId) {
      errors.push(
        `Municipality "${mun.id}" (region "${mun.regionId}") references department "${mun.departmentId}" in region "${deptRegion}"`,
      );
    }
  }

  // Coverage consistency
  if (geography.coverage.regionsIncluded !== geography.regions.length) {
    errors.push(
      `geography.coverage.regionsIncluded (${geography.coverage.regionsIncluded}) does not match regions.length (${geography.regions.length})`,
    );
  }
  if (geography.coverage.departmentsIncluded !== geography.departments.length) {
    errors.push(
      `geography.coverage.departmentsIncluded (${geography.coverage.departmentsIncluded}) does not match departments.length (${geography.departments.length})`,
    );
  }
  if (
    geography.coverage.constituenciesIncluded !==
    geography.constituencies.length
  ) {
    errors.push(
      `geography.coverage.constituenciesIncluded (${geography.coverage.constituenciesIncluded}) does not match constituencies.length (${geography.constituencies.length})`,
    );
  }
  if (
    geography.coverage.municipalitiesIncluded !==
    geography.municipalities.length
  ) {
    errors.push(
      `geography.coverage.municipalitiesIncluded (${geography.coverage.municipalitiesIncluded}) does not match municipalities.length (${geography.municipalities.length})`,
    );
  }

  // Party checks
  const partyIds = collectUniqueErrors(
    "party.id",
    parties.parties.map((p) => p.id),
    errors,
  );

  // Lists 2027 checks
  collectUniqueErrors(
    "list.id",
    lists2027.lists.map((l) => l.id),
    errors,
  );
  for (const list of lists2027.lists) {
    if (!partyIds.has(list.partyId)) {
      errors.push(
        `Candidate list "${list.id}" references unknown partyId "${list.partyId}"`,
      );
    }
    if (!regionIds.has(list.regionId)) {
      errors.push(
        `Candidate list "${list.id}" references unknown regionId "${list.regionId}"`,
      );
    }
    const deptRegion = departmentMap.get(list.departmentId);
    if (!deptRegion) {
      errors.push(
        `Candidate list "${list.id}" references unknown departmentId "${list.departmentId}"`,
      );
    } else if (deptRegion !== list.regionId) {
      errors.push(
        `Candidate list "${list.id}" region "${list.regionId}" mismatches department "${list.departmentId}" region "${deptRegion}"`,
      );
    }

    if (list.electionType === "legislative") {
      if (!list.constituencyId) {
        errors.push(
          `Legislative candidate list "${list.id}" is missing constituencyId`,
        );
      } else {
        const conInfo = constituencyMap.get(list.constituencyId);
        if (!conInfo) {
          errors.push(
            `Legislative candidate list "${list.id}" references unknown constituencyId "${list.constituencyId}"`,
          );
        } else {
          if (conInfo.regionId !== list.regionId) {
            errors.push(
              `Legislative candidate list "${list.id}" region mismatches constituency "${list.constituencyId}"`,
            );
          }
          if (!conInfo.departmentIds.includes(list.departmentId)) {
            errors.push(
              `Legislative candidate list "${list.id}" department "${list.departmentId}" is not in constituency "${list.constituencyId}"`,
            );
          }
        }
      }
      for (const candidate of list.candidates) {
        if (candidate.role === "councillor") {
          errors.push(
            `Legislative candidate list "${list.id}" candidate #${candidate.order} has invalid role "councillor"`,
          );
        }
      }
    }

    if (list.electionType === "municipal") {
      if (!list.municipalityId) {
        errors.push(
          `Municipal candidate list "${list.id}" is missing municipalityId`,
        );
      } else {
        const munInfo = municipalityMap.get(list.municipalityId);
        if (!munInfo) {
          errors.push(
            `Municipal candidate list "${list.id}" references unknown municipalityId "${list.municipalityId}"`,
          );
        } else if (
          munInfo.regionId !== list.regionId ||
          munInfo.departmentId !== list.departmentId
        ) {
          errors.push(
            `Municipal candidate list "${list.id}" geography mismatches municipality "${list.municipalityId}"`,
          );
        }
      }
      for (const candidate of list.candidates) {
        if (candidate.role !== "councillor") {
          errors.push(
            `Municipal candidate list "${list.id}" candidate #${candidate.order} must have role "councillor"`,
          );
        }
      }
    }

    const seenOrders = new Set<number>();
    for (const candidate of list.candidates) {
      if (seenOrders.has(candidate.order)) {
        errors.push(
          `Candidate list "${list.id}" has duplicate candidate order ${candidate.order}`,
        );
      }
      seenOrders.add(candidate.order);
    }
  }

  // Assembly checks (180 seats)
  const regionalSeatSum = geography.regions.reduce(
    (sum, region) => sum + region.assemblySeats,
    0,
  );
  if (regionalSeatSum !== assembly.totalSeats) {
    errors.push(
      `Sum of region assemblySeats (${regionalSeatSum}) must equal assembly.totalSeats (${assembly.totalSeats})`,
    );
  }

  collectUniqueErrors(
    "assembly.outgoingTerm.partySeats.partyId",
    assembly.outgoingTerm.partySeats.map((p) => p.partyId),
    errors,
  );
  for (const row of assembly.outgoingTerm.partySeats) {
    if (!partyIds.has(row.partyId)) {
      errors.push(
        `assembly.outgoingTerm references unknown partyId "${row.partyId}"`,
      );
    }
  }
  const outgoingSeatSum = assembly.outgoingTerm.partySeats.reduce(
    (sum, row) => sum + row.seats,
    0,
  );
  if (outgoingSeatSum !== assembly.totalSeats) {
    errors.push(
      `assembly.outgoingTerm.partySeats sum (${outgoingSeatSum}) must equal ${assembly.totalSeats}`,
    );
  }

  if (assembly.election2027.status === "pre_election") {
    if (assembly.election2027.resultsAvailable) {
      errors.push(
        `assembly.election2027.resultsAvailable must be false when status is "pre_election"`,
      );
    }
    if (assembly.election2027.partySeats.length > 0) {
      errors.push(
        `assembly.election2027.partySeats must be empty while status is "pre_election"`,
      );
    }
  } else {
    collectUniqueErrors(
      "assembly.election2027.partySeats.partyId",
      assembly.election2027.partySeats.map((p) => p.partyId),
      errors,
    );
    for (const row of assembly.election2027.partySeats) {
      if (!partyIds.has(row.partyId)) {
        errors.push(
          `assembly.election2027 references unknown partyId "${row.partyId}"`,
        );
      }
    }
    const election2027SeatSum = assembly.election2027.partySeats.reduce(
      (sum, row) => sum + row.seats,
      0,
    );
    if (election2027SeatSum !== assembly.totalSeats) {
      errors.push(
        `assembly.election2027.partySeats sum (${election2027SeatSum}) must equal ${assembly.totalSeats}`,
      );
    }
  }

  if (errors.length > 0) {
    console.error("Civic237 data validation failed:");
    for (const err of errors) {
      console.error(` - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    [
      "Civic237 data validation passed:",
      `regions=${geography.regions.length} (${regionalSeatSum} seats)`,
      `departments=${geography.departments.length}`,
      `constituencies=${geography.constituencies.length}`,
      `municipalities=${geography.municipalities.length}`,
      `parties=${parties.parties.length}`,
      `lists2027=${lists2027.lists.length} (${lists2027.publicationStatus})`,
      `outgoingAssembly=${outgoingSeatSum} seats`,
    ].join(" | "),
  );
}

main();
