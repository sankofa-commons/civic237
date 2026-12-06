import type { BilingualText, DatasetStatus, Locale } from "@/types/elections";

export const DEFAULT_LOCALE: Locale = "fr";
export const LANGUAGE_STORAGE_KEY = "civic237_lang";

export interface UIStrings {
  brandName: string;
  headerStatusReady: string;
  headerStatusOnline: string;
  headerStatusOffline: string;
  nav: {
    explorer: string;
    lists: string;
    assembly: string;
    data: string;
  };
  common: {
    sortedAlphabetically: string;
    alphabeticalNotice: string;
    senateExcludedShort: string;
    sourceLabel: string;
    allRegions: string;
    allDepartments: string;
    regionLabel: string;
    departmentLabel: string;
    seatsUnit: string;
    seatUnitSingular: string;
    listsUnit: string;
    listUnitSingular: string;
    noResults: string;
    skipToContent: string;
    clearSearch: string;
  };
  boundaries: {
    eyebrow: string;
    liteTag: string;
    title: string;
    lead: string;
    searchPlaceholder: string;
    browseHeading: string;
    sortedAz: string;
    stepRegion: string;
    stepDepartment: string;
    stepType: string;
    filterAll: string;
    filterLegislative: string;
    filterMunicipal: string;
    resultsHeadingAll: string;
    resultsShown: string;
    departmentsCountSuffix: string;
    regionSuffix: string;
    departmentSuffix: string;
    constituencySuffix: string;
    councilSuffix: string;
    sourceCardTitle: string;
    coverageNoteLabel: string;
  };
  lists: {
    eyebrow: string;
    title: string;
    lead: string;
    badgeLegislative: string;
    badgeMunicipal: string;
    switchConstituency: string;
    switchCouncil: string;
    closeSwitcher: string;
    selectBoundaryTitle: string;
    selectBoundaryPrompt: string;
    chooseBoundaryLabel: string;
    sortBannerTitle: string;
    sortBannerBodyLegislative: string;
    sortBannerBodyMunicipal: string;
    listHeadTag: string;
    titularHeading: string;
    alternateHeading: string;
    previewHeading: string;
    showAllCandidates: string;
    showTopPreview: string;
    awaitingTitle: string;
    expectedReleaseLabel: string;
    registeredPartiesHeading: string;
  };
  assembly: {
    eyebrow: string;
    seatsTag: string;
    title: string;
    lead: string;
    tabCurrent: string;
    tab2027: string;
    sortedTitle: string;
    totalLabel: string;
    preElectionTitle: string;
    regionalBreakdownTitle: string;
    scheduledLabel: string;
  };
  status: {
    eyebrow: string;
    title: string;
    lead: string;
    cacheTitle: string;
    badgeReady: string;
    badgeOnlineOnly: string;
    badgeChecking: string;
    storedLabel: string;
    lastCheckedLabel: string;
    neverChecked: string;
    checkUpdatesBtn: string;
    checkingUpdatesBtn: string;
    checkResultUpToDate: string;
    checkResultOffline: string;
    checkResultError: string;
    freshnessHeading: string;
    methodologyHeading: string;
    electionDateLabel: string;
    listsDateLabel: string;
  };
  datasetStatusLabels: Record<DatasetStatus, string>;
}

export const DICTIONARY: Record<Locale, UIStrings> = {
  fr: {
    brandName: "Civic237",
    headerStatusReady: "Prêt hors-ligne",
    headerStatusOnline: "En ligne",
    headerStatusOffline: "Hors-ligne",
    nav: {
      explorer: "Explorer",
      lists: "Listes",
      assembly: "Assemblée",
      data: "Données",
    },
    common: {
      sortedAlphabetically: "Triées par ordre alphabétique",
      alphabeticalNotice:
        "Triées par ordre alphabétique strict par sigle officiel, sans classement éditorial.",
      senateExcludedShort:
        "Le Sénat est exclu pour le moment (aucun renouvellement lors de ce scrutin).",
      sourceLabel: "Source",
      allRegions: "Toutes les régions",
      allDepartments: "Tous les départements",
      regionLabel: "Région",
      departmentLabel: "Département",
      seatsUnit: "sièges",
      seatUnitSingular: "siège",
      listsUnit: "listes",
      listUnitSingular: "liste",
      noResults: "Aucune circonscription ou commune ne correspond aux filtres.",
      skipToContent: "Aller au contenu",
      clearSearch: "Effacer la recherche",
    },
    boundaries: {
      eyebrow: "ÉLECTIONS DU 7 FÉV. 2027",
      liteTag: "2G/3G LITE",
      title: "Explorateur des limites électorales",
      lead: "Trouvez votre circonscription législative ou commune municipale et consultez le nombre de sièges.",
      searchPlaceholder: "Rechercher circonscription, commune, département...",
      browseHeading: "Parcourir par territoire",
      sortedAz: "Tri A–Z",
      stepRegion: "1. Région",
      stepDepartment: "2. Département",
      stepType: "3. Type de scrutin",
      filterAll: "Tous",
      filterLegislative: "Législatives",
      filterMunicipal: "Municipales",
      resultsHeadingAll: "Limites électorales",
      resultsShown: "AFFICHÉES",
      departmentsCountSuffix: "départements",
      regionSuffix: "Région",
      departmentSuffix: "Département",
      constituencySuffix: "Circonscription",
      councilSuffix: "Commune",
      sourceCardTitle: "Source des limites électorales",
      coverageNoteLabel: "Couverture actuelle",
    },
    lists: {
      eyebrow: "LISTES DE CANDIDATURES",
      title: "Listes de candidatures 2027",
      lead: "Sélectionnez une circonscription législative ou une commune pour consulter les listes.",
      badgeLegislative: "Législatives",
      badgeMunicipal: "Municipales",
      switchConstituency: "Changer de circonscription",
      switchCouncil: "Changer de commune",
      closeSwitcher: "Fermer le sélecteur",
      selectBoundaryTitle: "Choisir une circonscription ou commune",
      selectBoundaryPrompt:
        "Aucune limite n'est encore sélectionnée. Choisissez une région, un département et une circonscription ou commune pour afficher les listes 2027.",
      chooseBoundaryLabel: "Circonscription ou commune",
      sortBannerTitle: "Triées par ordre alphabétique",
      sortBannerBodyLegislative:
        "Les listes sont classées par ordre alphabétique du sigle officiel.",
      sortBannerBodyMunicipal:
        "Les listes municipales sont classées par ordre alphabétique du sigle officiel.",
      listHeadTag: "Tête de liste",
      titularHeading: "Candidats titulaires",
      alternateHeading: "Candidats suppléants",
      previewHeading: "Tête de liste et premiers candidats",
      showAllCandidates: "Afficher tous les candidats",
      showTopPreview: "Afficher l'aperçu (5 premiers)",
      awaitingTitle: "Publication officielle attendue",
      expectedReleaseLabel: "Parution ELECAM attendue",
      registeredPartiesHeading: "Partis suivis (ordre alphabétique)",
    },
    assembly: {
      eyebrow: "APERÇU DE LA CHAMBRE",
      seatsTag: "180 SIÈGES",
      title: "Assemblée nationale",
      lead: "180 sièges élus au suffrage direct dans les 10 régions.",
      tabCurrent: "Composition actuelle",
      tab2027: "Résultats 2027",
      sortedTitle: "Triées par ordre alphabétique",
      totalLabel: "TOTAL",
      preElectionTitle: "Statut pré-électoral — Scrutin du 7 février 2027",
      regionalBreakdownTitle: "Répartition des 180 sièges par région",
      scheduledLabel: "Scrutin prévu",
    },
    status: {
      eyebrow: "TRANSPARENCE & CACHE",
      title: "État des données & mode hors-ligne",
      lead: "Conçu pour les réseaux 2G/3G : aucune requête en arrière-plan, stockage local compact et sources explicites.",
      cacheTitle: "Cache local de l'appareil",
      badgeReady: "Prêt hors-ligne",
      badgeOnlineOnly: "En ligne",
      badgeChecking: "Vérification...",
      storedLabel: "stockés",
      lastCheckedLabel: "Dernière vérification",
      neverChecked: "Pas encore vérifié manuellement",
      checkUpdatesBtn: "Vérifier les mises à jour",
      checkingUpdatesBtn: "Vérification en cours...",
      checkResultUpToDate: "Données à jour et pages mises en cache localement.",
      checkResultOffline:
        "Appareil hors-ligne : les données embarquées et le cache local restent disponibles.",
      checkResultError:
        "Vérification impossible pour le moment. Les données locales restent utilisables.",
      freshnessHeading: "Fraîcheur des jeux de données",
      methodologyHeading: "Neutralité éditoriale & méthodologie",
      electionDateLabel: "Scrutin",
      listsDateLabel: "Listes attendues",
    },
    datasetStatusLabels: {
      seed: "Jeu initial",
      preliminary: "Préliminaire",
      official: "Officiel",
      awaiting_publication: "En attente",
    },
  },
  en: {
    brandName: "Civic237",
    headerStatusReady: "Offline ready",
    headerStatusOnline: "Online",
    headerStatusOffline: "Offline",
    nav: {
      explorer: "Explorer",
      lists: "Lists",
      assembly: "Assembly",
      data: "Data",
    },
    common: {
      sortedAlphabetically: "Sorted alphabetically",
      alphabeticalNotice:
        "Strictly sorted alphabetically by official party acronym, with no editorial ranking.",
      senateExcludedShort:
        "The Senate is excluded for now (no renewal in this election).",
      sourceLabel: "Source",
      allRegions: "All regions",
      allDepartments: "All departments",
      regionLabel: "Region",
      departmentLabel: "Department",
      seatsUnit: "seats",
      seatUnitSingular: "seat",
      listsUnit: "lists",
      listUnitSingular: "list",
      noResults: "No constituency or council matches these filters.",
      skipToContent: "Skip to content",
      clearSearch: "Clear search",
    },
    boundaries: {
      eyebrow: "7 FEB 2027 ELECTIONS",
      liteTag: "2G/3G LITE",
      title: "Electoral Boundaries Explorer",
      lead: "Find your legislative constituency or municipal council and inspect official seat allocations.",
      searchPlaceholder: "Search constituency, council, department...",
      browseHeading: "Browse by territory",
      sortedAz: "Sorted A–Z",
      stepRegion: "1. Region",
      stepDepartment: "2. Department",
      stepType: "3. Election type",
      filterAll: "All",
      filterLegislative: "Legislative",
      filterMunicipal: "Municipal",
      resultsHeadingAll: "Boundaries",
      resultsShown: "SHOWN",
      departmentsCountSuffix: "departments",
      regionSuffix: "Region",
      departmentSuffix: "Department",
      constituencySuffix: "Constituency",
      councilSuffix: "Council",
      sourceCardTitle: "Boundary data source",
      coverageNoteLabel: "Current coverage",
    },
    lists: {
      eyebrow: "CANDIDATE LISTS",
      title: "2027 Candidate Lists",
      lead: "Select a legislative constituency or municipal council to inspect candidate lists.",
      badgeLegislative: "Legislative",
      badgeMunicipal: "Municipal",
      switchConstituency: "Switch constituency",
      switchCouncil: "Switch council",
      closeSwitcher: "Close selector",
      selectBoundaryTitle: "Select a constituency or council",
      selectBoundaryPrompt:
        "No boundary is selected yet. Pick a region, department, and constituency or council to view 2027 candidate lists.",
      chooseBoundaryLabel: "Constituency or council",
      sortBannerTitle: "Sorted alphabetically",
      sortBannerBodyLegislative:
        "Candidate lists are ordered alphabetically by official party acronym.",
      sortBannerBodyMunicipal:
        "Municipal council lists are ordered alphabetically by official party acronym.",
      listHeadTag: "List head",
      titularHeading: "Titular candidates",
      alternateHeading: "Alternate candidates",
      previewHeading: "List head & top candidates",
      showAllCandidates: "Show all candidates",
      showTopPreview: "Show top 5 preview",
      awaitingTitle: "Awaiting official publication",
      expectedReleaseLabel: "Expected ELECAM release",
      registeredPartiesHeading: "Tracked parties (alphabetical order)",
    },
    assembly: {
      eyebrow: "CHAMBER OVERVIEW",
      seatsTag: "180 SEATS",
      title: "National Assembly",
      lead: "180 directly elected seats across 10 regions.",
      tabCurrent: "Current composition",
      tab2027: "2027 Results",
      sortedTitle: "Sorted alphabetically",
      totalLabel: "TOTAL",
      preElectionTitle: "Pre-election status — February 7, 2027 vote",
      regionalBreakdownTitle: "180-seat allocation by region",
      scheduledLabel: "Scheduled vote",
    },
    status: {
      eyebrow: "TRANSPARENCY & CACHE",
      title: "Data Status & Offline Mode",
      lead: "Designed for 2G/3G networks: no background polling, compact local storage, and explicit source attribution.",
      cacheTitle: "Local device cache",
      badgeReady: "Ready offline",
      badgeOnlineOnly: "Online",
      badgeChecking: "Checking...",
      storedLabel: "stored",
      lastCheckedLabel: "Last checked",
      neverChecked: "Not checked manually yet",
      checkUpdatesBtn: "Check for updates",
      checkingUpdatesBtn: "Checking for updates...",
      checkResultUpToDate: "Datasets are up to date and static routes are cached locally.",
      checkResultOffline:
        "Device is offline: bundled datasets and cached pages remain available.",
      checkResultError:
        "Unable to reach the server right now. Bundled local data remains available.",
      freshnessHeading: "Dataset freshness",
      methodologyHeading: "Editorial neutrality & methodology",
      electionDateLabel: "Election date",
      listsDateLabel: "Lists expected",
    },
    datasetStatusLabels: {
      seed: "Starter seed",
      preliminary: "Preliminary",
      official: "Official",
      awaiting_publication: "Awaiting release",
    },
  },
};

const COLLATORS: Record<Locale, Intl.Collator> = {
  fr: new Intl.Collator("fr", { sensitivity: "base", numeric: true }),
  en: new Intl.Collator("en", { sensitivity: "base", numeric: true }),
};

const DATE_FORMATTERS: Record<Locale, Intl.DateTimeFormat> = {
  fr: new Intl.DateTimeFormat("fr-CM", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }),
  en: new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }),
};

const SHORT_DATE_FORMATTERS: Record<Locale, Intl.DateTimeFormat> = {
  fr: new Intl.DateTimeFormat("fr-CM", {
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  }),
  en: new Intl.DateTimeFormat("en-GB", {
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  }),
};

const PERCENT_FORMATTERS: Record<Locale, Intl.NumberFormat> = {
  fr: new Intl.NumberFormat("fr-CM", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }),
  en: new Intl.NumberFormat("en-GB", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }),
};

export function pickText(text: BilingualText, locale: Locale): string {
  return text[locale];
}

export function sortAlphabetical<T>(
  items: readonly T[],
  getLabel: (item: T) => string,
  locale: Locale,
): T[] {
  const collator = COLLATORS[locale];
  return [...items].sort((a, b) => collator.compare(getLabel(a), getLabel(b)));
}

export function formatIsoDate(isoDate: string, locale: Locale): string {
  const parsed = new Date(
    isoDate.length === 10 ? `${isoDate}T00:00:00Z` : isoDate,
  );
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return DATE_FORMATTERS[locale].format(parsed);
}

export function formatShortDayMonth(isoDate: string, locale: Locale): string {
  const parsed = new Date(
    isoDate.length === 10 ? `${isoDate}T00:00:00Z` : isoDate,
  );
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return SHORT_DATE_FORMATTERS[locale].format(parsed);
}

export function formatPercent(value: number, locale: Locale): string {
  return `${PERCENT_FORMATTERS[locale].format(value)}%`;
}
