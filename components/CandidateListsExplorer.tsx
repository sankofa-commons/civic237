"use client";

import { useMemo, useState } from "react";
import { DatasetMetaFooter } from "@/components/DatasetMetaFooter";
import { useLanguage } from "@/components/LanguageProvider";
import { geographyData, lists2027Data, partiesData } from "@/lib/data";
import { formatIsoDate, pickText, sortAlphabetical } from "@/lib/i18n";
import type { ElectionType } from "@/types/elections";

export function CandidateListsExplorer() {
  const { locale, strings } = useLanguage();
  const [electionFilter, setElectionFilter] = useState<"all" | ElectionType>(
    "all",
  );
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [partyFilter, setPartyFilter] = useState<string>("all");

  const sortedRegions = useMemo(
    () =>
      sortAlphabetical(
        geographyData.regions,
        (r) => pickText(r.name, locale),
        locale,
      ),
    [locale],
  );

  const sortedParties = useMemo(
    () =>
      sortAlphabetical(
        partiesData.parties,
        (p) => pickText(p.acronym, locale),
        locale,
      ),
    [locale],
  );

  const partyById = useMemo(
    () => new Map(partiesData.parties.map((p) => [p.id, p])),
    [],
  );
  const regionById = useMemo(
    () => new Map(geographyData.regions.map((r) => [r.id, r])),
    [],
  );
  const constituencyById = useMemo(
    () => new Map(geographyData.constituencies.map((c) => [c.id, c])),
    [],
  );
  const municipalityById = useMemo(
    () => new Map(geographyData.municipalities.map((m) => [m.id, m])),
    [],
  );

  const filteredLists = useMemo(() => {
    const scoped = lists2027Data.lists.filter((list) => {
      if (electionFilter !== "all" && list.electionType !== electionFilter) {
        return false;
      }
      if (regionFilter !== "all" && list.regionId !== regionFilter) {
        return false;
      }
      if (partyFilter !== "all" && list.partyId !== partyFilter) {
        return false;
      }
      return true;
    });
    return sortAlphabetical(
      scoped,
      (list) => pickText(list.listTitle, locale),
      locale,
    );
  }, [electionFilter, regionFilter, partyFilter, locale]);

  return (
    <section aria-labelledby="lists-heading" className="space-y-4">
      <div className="space-y-1">
        <h1
          id="lists-heading"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          {strings.lists.title}
        </h1>
        <p className="text-sm text-slate-600">{strings.lists.lead}</p>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3.5 text-sm text-blue-950 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold">
            {lists2027Data.publicationStatus === "awaiting_dec9_publication"
              ? strings.lists.awaitingTitle
              : pickText(lists2027Data.source.label, locale)}
          </p>
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-blue-900 border border-blue-200">
            {strings.lists.expectedReleaseLabel}:{" "}
            {formatIsoDate(lists2027Data.expectedOfficialReleaseDate, locale)}
          </span>
        </div>
        <p className="text-xs leading-relaxed">
          {pickText(lists2027Data.statusNote, locale)}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg border border-slate-200 bg-white p-3">
        <label className="block text-xs font-semibold text-slate-700 space-y-1">
          <span>{locale === "fr" ? "Scrutin" : "Election"}</span>
          <select
            value={electionFilter}
            onChange={(e) =>
              setElectionFilter(e.target.value as "all" | ElectionType)
            }
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm font-normal text-slate-900"
          >
            <option value="all">{strings.lists.filterAllTypes}</option>
            <option value="legislative">
              {strings.lists.filterLegislative}
            </option>
            <option value="municipal">{strings.lists.filterMunicipal}</option>
          </select>
        </label>

        <label className="block text-xs font-semibold text-slate-700 space-y-1">
          <span>{strings.common.regionLabel}</span>
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm font-normal text-slate-900"
          >
            <option value="all">{strings.common.allRegions}</option>
            {sortedRegions.map((region) => (
              <option key={region.id} value={region.id}>
                {pickText(region.name, locale)}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-semibold text-slate-700 space-y-1">
          <span>{strings.common.partyLabel}</span>
          <select
            value={partyFilter}
            onChange={(e) => setPartyFilter(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm font-normal text-slate-900"
          >
            <option value="all">{strings.common.allParties}</option>
            {sortedParties.map((party) => (
              <option key={party.id} value={party.id}>
                {pickText(party.acronym, locale)} — {pickText(party.name, locale)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filteredLists.length > 0 ? (
        <ul className="space-y-3">
          {filteredLists.map((list) => {
            const party = partyById.get(list.partyId);
            const region = regionById.get(list.regionId);
            const area =
              list.electionType === "legislative" && list.constituencyId
                ? constituencyById.get(list.constituencyId)
                : list.municipalityId
                  ? municipalityById.get(list.municipalityId)
                  : undefined;

            return (
              <li
                key={list.id}
                className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-slate-900">
                      {pickText(list.listTitle, locale)}
                    </h2>
                    <p className="text-xs text-slate-600">
                      {party ? pickText(party.acronym, locale) : list.partyId} ·{" "}
                      {region ? pickText(region.name, locale) : list.regionId}
                      {area ? ` · ${pickText(area.name, locale)}` : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800 border border-slate-200">
                    {list.candidates.length} {strings.lists.candidatesCount}
                  </span>
                </div>

                <ol className="divide-y divide-slate-100 border-t border-slate-100 pt-1 text-xs">
                  {list.candidates.map((candidate) => (
                    <li
                      key={`${list.id}-${candidate.order}`}
                      className="flex items-center justify-between gap-2 py-1.5"
                    >
                      <span className="font-medium text-slate-800">
                        {candidate.order}. {candidate.fullName}
                      </span>
                      <span className="text-slate-500">
                        {candidate.role === "titular"
                          ? strings.lists.titularRole
                          : candidate.role === "alternate"
                            ? strings.lists.alternateRole
                            : strings.lists.councillorRole}
                      </span>
                    </li>
                  ))}
                </ol>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-600 space-y-2">
          <p className="font-medium text-slate-800">{strings.common.noResults}</p>
          <p className="text-xs">
            {locale === "fr"
              ? `Partis suivis dans le registre initial (${sortedParties.length}) : ${sortedParties
                  .map((p) => pickText(p.acronym, locale))
                  .join(", ")}.`
              : `Tracked parties in initial registry (${sortedParties.length}): ${sortedParties
                  .map((p) => pickText(p.acronym, locale))
                  .join(", ")}.`}
          </p>
        </div>
      )}

      <DatasetMetaFooter
        source={lists2027Data.source}
        updatedAt={lists2027Data.updatedAt}
      />
    </section>
  );
}
