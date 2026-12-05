export type Locale = "fr" | "en";

export interface BilingualText {
  fr: string;
  en: string;
}

/** ISO-8601 date (`YYYY-MM-DD`) or timestamp (`YYYY-MM-DDTHH:mm:ssZ`). */
export type ISODateString = string;

export type ElectionType = "legislative" | "municipal";

export type DatasetKey = "geography" | "parties" | "lists2027" | "assembly";

export type DatasetStatus =
  | "seed"
  | "preliminary"
  | "official"
  | "awaiting_publication";

export interface DataSource {
  id: string;
  label: BilingualText;
  url?: string;
  documentRef?: string;
}

export interface DatasetSummary {
  key: DatasetKey;
  file: string;
  title: BilingualText;
  status: DatasetStatus;
  updatedAt: ISODateString;
  source: DataSource;
  coverageNote: BilingualText;
}

export interface SiteMetadata {
  schemaVersion: string;
  project: {
    name: string;
    domain: string;
    organization: string;
    repository: string;
    tagline: BilingualText;
  };
  election: {
    date: ISODateString;
    candidateListsExpectedDate: ISODateString;
    scope: ElectionType[];
    excludedScopeNote: BilingualText;
    neutralityNotice: BilingualText;
  };
  offline: {
    staticExport: boolean;
    estimatedInitialPayloadKb: number;
    note: BilingualText;
  };
  datasets: DatasetSummary[];
}

export interface Region {
  id: string;
  code: string;
  name: BilingualText;
  capital: string;
  assemblySeats: number;
}

export interface Department {
  id: string;
  regionId: string;
  name: BilingualText;
  capital: string;
}

export interface LegislativeConstituency {
  id: string;
  regionId: string;
  departmentIds: string[];
  name: BilingualText;
  seats: number;
  notes?: BilingualText;
}

export interface Municipality {
  id: string;
  regionId: string;
  departmentId: string;
  name: BilingualText;
  councilSeats: number;
  kind: "commune" | "commune_arrondissement";
}

export interface GeographyDataset {
  updatedAt: ISODateString;
  source: DataSource;
  coverage: {
    regionsTotal: number;
    regionsIncluded: number;
    departmentsTotal: number;
    departmentsIncluded: number;
    constituenciesIncluded: number;
    municipalitiesIncluded: number;
    note: BilingualText;
  };
  regions: Region[];
  departments: Department[];
  constituencies: LegislativeConstituency[];
  municipalities: Municipality[];
}

export interface PoliticalParty {
  id: string;
  acronym: BilingualText;
  name: BilingualText;
  accentColor: string;
  notes?: BilingualText;
}

export interface PartiesDataset {
  updatedAt: ISODateString;
  source: DataSource;
  parties: PoliticalParty[];
}

export interface CandidateEntry {
  order: number;
  fullName: string;
  role: "titular" | "alternate" | "councillor";
}

export interface CandidateList {
  id: string;
  electionType: ElectionType;
  partyId: string;
  regionId: string;
  departmentId: string;
  constituencyId?: string;
  municipalityId?: string;
  status:
    | "pending_dec9_publication"
    | "published_provisional"
    | "published_final"
    | "rejected";
  listTitle: BilingualText;
  candidates: CandidateEntry[];
  sourceRef?: string;
}

export interface Lists2027Dataset {
  updatedAt: ISODateString;
  source: DataSource;
  electionDate: ISODateString;
  expectedOfficialReleaseDate: ISODateString;
  publicationStatus: "awaiting_dec9_publication" | "provisional" | "official";
  statusNote: BilingualText;
  lists: CandidateList[];
}

export interface PartySeatCount {
  partyId: string;
  seats: number;
  note?: BilingualText;
}

export interface AssemblyDataset {
  updatedAt: ISODateString;
  source: DataSource;
  totalSeats: number;
  chamberName: BilingualText;
  excludedChamberNote: BilingualText;
  outgoingTerm: {
    label: BilingualText;
    electionDate: ISODateString;
    status: DatasetStatus;
    source: DataSource;
    updatedAt: ISODateString;
    partySeats: PartySeatCount[];
  };
  election2027: {
    electionDate: ISODateString;
    status: "pre_election" | "provisional" | "official";
    resultsAvailable: boolean;
    totalSeats: number;
    statusNote: BilingualText;
    source: DataSource;
    updatedAt: ISODateString;
    partySeats: PartySeatCount[];
  };
}
