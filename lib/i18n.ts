import type { BilingualText, DatasetStatus, Locale } from "@/types/elections";

export const DEFAULT_LOCALE: Locale = "fr";
export const LANGUAGE_STORAGE_KEY = "civic237_lang";

export interface UIStrings {
  brandName: string;
  electionSubtitle: string;
  nav: {
    boundaries: string;
    lists: string;
    assembly: string;
    status: string;
  };
  common: {
    alphabeticalNotice: string;
    senateExcludedShort: string;
    sourceLabel: string;
    updatedLabel: string;
    allRegions: string;
    allDepartments: string;
    allParties: string;
    regionLabel: string;
    departmentLabel: string;
    partyLabel: string;
    seatsUnit: string;
    seatUnitSingular: string;
    councilSeatsUnit: string;
    noResults: string;
    skipToContent: string;
  };
  boundaries: {
    title: string;
    lead: string;
    modeLegislative: string;
    modeMunicipal: string;
    constituenciesHeading: string;
    municipalitiesHeading: string;
    departmentsCovered: string;
    capitalLabel: string;
    coverageBanner: string;
    kindCommune: string;
    kindArrondissement: string;
  };
  lists: {
    title: string;
    lead: string;
    filterAllTypes: string;
    filterLegislative: string;
    filterMunicipal: string;
    expectedReleaseLabel: string;
    awaitingTitle: string;
    candidatesCount: string;
    titularRole: string;
    alternateRole: string;
    councillorRole: string;
  };
  assembly: {
    title: string;
    lead: string;
    tab2027: string;
    tabOutgoing: string;
    totalSeatsLabel: string;
    preElectionTitle: string;
    regionalBreakdownTitle: string;
    partyBreakdownTitle: string;
    seatsShareLabel: string;
  };
  status: {
    title: string;
    lead: string;
    datasetsHeading: string;
    offlineHeading: string;
    offlineCacheAction: string;
    offlineCacheDone: string;
    offlineCacheUnsupported: string;
    offlineCacheError: string;
    cachedAtLabel: string;
    payloadLabel: string;
    electionDateLabel: string;
    listsDateLabel: string;
    projectScopeHeading: string;
  };
  datasetStatusLabels: Record<DatasetStatus, string>;
}

export const DICTIONARY: Record<Locale, UIStrings> = {
  fr: {
    brandName: "Civic237",
    electionSubtitle: "Législatives & Municipales · 7 fév. 2027",
    nav: {
      boundaries: "Limites",
      lists: "Listes 2027",
      assembly: "Assemblée",
      status: "Données",
    },
    common: {
      alphabeticalNotice:
        "Tri alphabétique neutre : aucun classement ou mise en avant éditoriale.",
      senateExcludedShort:
        "Le Sénat est exclu pour le moment (législatives & municipales uniquement).",
      sourceLabel: "Source",
      updatedLabel: "Mis à jour",
      allRegions: "Toutes les régions",
      allDepartments: "Tous les départements",
      allParties: "Tous les partis",
      regionLabel: "Région",
      departmentLabel: "Département",
      partyLabel: "Parti",
      seatsUnit: "sièges",
      seatUnitSingular: "siège",
      councilSeatsUnit: "conseillers",
      noResults: "Aucun élément ne correspond à ces filtres.",
      skipToContent: "Aller au contenu",
    },
    boundaries: {
      title: "Limites & circonscriptions",
      lead: "Explorez les circonscriptions législatives et les communes municipales du Cameroun.",
      modeLegislative: "Législatives",
      modeMunicipal: "Municipales",
      constituenciesHeading: "Circonscriptions législatives",
      municipalitiesHeading: "Communes & arrondissements",
      departmentsCovered: "Départements",
      capitalLabel: "Chef-lieu",
      coverageBanner: "Couverture actuelle du jeu de données",
      kindCommune: "Commune",
      kindArrondissement: "Commune d'arrondissement",
    },
    lists: {
      title: "Listes de candidatures 2027",
      lead: "Préparé pour l'intégration des listes officielles attendues le 9 décembre 2026.",
      filterAllTypes: "Tous scrutins",
      filterLegislative: "Législatives",
      filterMunicipal: "Municipales",
      expectedReleaseLabel: "Publication officielle attendue",
      awaitingTitle: "En attente de publication officielle (9 déc. 2026)",
      candidatesCount: "candidats",
      titularRole: "Titulaire",
      alternateRole: "Suppléant",
      councillorRole: "Conseiller",
    },
    assembly: {
      title: "Assemblée nationale (180 sièges)",
      lead: "Répartition des 180 sièges par parti et par région.",
      tab2027: "Scrutin 2027",
      tabOutgoing: "Sortante (2020)",
      totalSeatsLabel: "Total légal",
      preElectionTitle: "Statut pré-électoral — Scrutin du 7 février 2027",
      regionalBreakdownTitle: "Répartition des 180 sièges par région",
      partyBreakdownTitle: "Composition sortante par parti (180 sièges)",
      seatsShareLabel: "sièges sur 180",
    },
    status: {
      title: "État des données & mode hors-ligne",
      lead: "Traçabilité des sources, dates de mise à jour et cache local pour connexions 2G/3G.",
      datasetsHeading: "Jeux de données actifs",
      offlineHeading: "Mode hors-ligne & faible bande passante",
      offlineCacheAction: "Enregistrer les 4 écrans hors-ligne",
      offlineCacheDone: "Pages statiques mises en cache dans ce navigateur.",
      offlineCacheUnsupported:
        "Le cache navigateur avancé n'est pas disponible sur cet appareil ; la mise en cache HTTP reste active.",
      offlineCacheError:
        "Impossible de mettre en cache pour le moment. Réessayez avec une connexion active.",
      cachedAtLabel: "Dernière sauvegarde locale",
      payloadLabel: "Empreinte initiale estimée",
      electionDateLabel: "Date du scrutin",
      listsDateLabel: "Publication attendue des listes",
      projectScopeHeading: "Périmètre & neutralité",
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
    electionSubtitle: "Legislative & Municipal · Feb 7, 2027",
    nav: {
      boundaries: "Boundaries",
      lists: "2027 Lists",
      assembly: "Assembly",
      status: "Data Status",
    },
    common: {
      alphabeticalNotice:
        "Neutral alphabetical order: no editorial ranking or spotlighting.",
      senateExcludedShort:
        "Senate excluded for now (legislative & municipal elections only).",
      sourceLabel: "Source",
      updatedLabel: "Updated",
      allRegions: "All regions",
      allDepartments: "All departments",
      allParties: "All parties",
      regionLabel: "Region",
      departmentLabel: "Department",
      partyLabel: "Party",
      seatsUnit: "seats",
      seatUnitSingular: "seat",
      councilSeatsUnit: "councillors",
      noResults: "No records match the selected filters.",
      skipToContent: "Skip to content",
    },
    boundaries: {
      title: "Boundaries & constituencies",
      lead: "Browse legislative constituencies and municipal councils across Cameroon.",
      modeLegislative: "Legislative",
      modeMunicipal: "Municipal",
      constituenciesHeading: "Legislative constituencies",
      municipalitiesHeading: "Municipalities & subdivisions",
      departmentsCovered: "Departments",
      capitalLabel: "Capital",
      coverageBanner: "Current dataset coverage",
      kindCommune: "Municipality",
      kindArrondissement: "Subdivisional council",
    },
    lists: {
      title: "2027 candidate lists",
      lead: "Ready for structured integration of official lists expected December 9, 2026.",
      filterAllTypes: "All elections",
      filterLegislative: "Legislative",
      filterMunicipal: "Municipal",
      expectedReleaseLabel: "Expected official release",
      awaitingTitle: "Awaiting official publication (Dec 9, 2026)",
      candidatesCount: "candidates",
      titularRole: "Titular",
      alternateRole: "Alternate",
      councillorRole: "Councillor",
    },
    assembly: {
      title: "National Assembly (180 seats)",
      lead: "Distribution of the 180 seats by party and by region.",
      tab2027: "2027 Election",
      tabOutgoing: "Outgoing (2020)",
      totalSeatsLabel: "Constitutional total",
      preElectionTitle: "Pre-election status — February 7, 2027 vote",
      regionalBreakdownTitle: "180-seat allocation by region",
      partyBreakdownTitle: "Outgoing composition by party (180 seats)",
      seatsShareLabel: "of 180 seats",
    },
    status: {
      title: "Data status & offline mode",
      lead: "Source transparency, update timestamps, and local caching for 2G/3G networks.",
      datasetsHeading: "Active datasets",
      offlineHeading: "Offline & low-bandwidth readiness",
      offlineCacheAction: "Save all 4 screens for offline use",
      offlineCacheDone: "Static pages cached in this browser.",
      offlineCacheUnsupported:
        "Browser Cache API is unavailable on this device; standard HTTP caching still applies.",
      offlineCacheError:
        "Unable to save offline snapshot right now. Retry when connected.",
      cachedAtLabel: "Last saved locally",
      payloadLabel: "Estimated initial payload",
      electionDateLabel: "Election date",
      listsDateLabel: "Expected list release",
      projectScopeHeading: "Scope & neutrality",
    },
    datasetStatusLabels: {
      seed: "Starter seed",
      preliminary: "Preliminary",
      official: "Official",
      awaiting_publication: "Awaiting release",
    },
  },
};

export function pickText(text: BilingualText, locale: Locale): string {
  return text[locale];
}

export function sortAlphabetical<T>(
  items: readonly T[],
  getLabel: (item: T) => string,
  locale: Locale,
): T[] {
  const collator = new Intl.Collator(locale, {
    sensitivity: "base",
    numeric: true,
  });
  return [...items].sort((a, b) => collator.compare(getLabel(a), getLabel(b)));
}

export function formatIsoDate(isoDate: string, locale: Locale): string {
  const parsed = new Date(
    isoDate.length === 10 ? `${isoDate}T00:00:00Z` : isoDate,
  );
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat(locale === "fr" ? "fr-CM" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}
