"use client";

import { useMemo, useState } from "react";
import { DatasetMetaFooter } from "@/components/DatasetMetaFooter";
import { useLanguage } from "@/components/LanguageProvider";
import { assemblyData, geographyData, partiesData } from "@/lib/data";
import { formatIsoDate, pickText, sortAlphabetical } from "@/lib/i18n";

export function NationalAssemblyView() {
  const { locale, strings } = useLanguage();
  const [view, setView] = useState<"2027" | "outgoing">("2027");

  const partyById = useMemo(
    () => new Map(partiesData.parties.map((p) => [p.id, p])),
    [],
  );

  const sortedRegions = useMemo(
    () =>
      sortAlphabetical(
        geographyData.regions,
        (r) => pickText(r.name, locale),
        locale,
      ),
    [locale],
  );

  const sortedOutgoingParties = useMemo(() => {
    return sortAlphabetical(
      assemblyData.outgoingTerm.partySeats,
      (row) => {
        const party = partyById.get(row.partyId);
        return party ? pickText(party.acronym, locale) : row.partyId;
      },
      locale,
    );
  }, [locale, partyById]);

  const activeSource =
    view === "2027"
      ? assemblyData.election2027.source
      : assemblyData.outgoingTerm.source;
  const activeUpdatedAt =
    view === "2027"
      ? assemblyData.election2027.updatedAt
      : assemblyData.outgoingTerm.updatedAt;

  return (
    <section aria-labelledby="assembly-heading" className="space-y-4">
      <div className="space-y-1">
        <h1
          id="assembly-heading"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          {strings.assembly.title}
        </h1>
        <p className="text-sm text-slate-600">{strings.assembly.lead}</p>
      </div>

      <div
        role="group"
        aria-label={strings.assembly.title}
        className="grid grid-cols-2 gap-1 rounded-lg border border-slate-300 bg-white p-1"
      >
        <button
          type="button"
          onClick={() => setView("2027")}
          aria-pressed={view === "2027"}
          className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
            view === "2027"
              ? "bg-emerald-800 text-white"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          {strings.assembly.tab2027}
        </button>
        <button
          type="button"
          onClick={() => setView("outgoing")}
          aria-pressed={view === "outgoing"}
          className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
            view === "outgoing"
              ? "bg-emerald-800 text-white"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          {strings.assembly.tabOutgoing}
        </button>
      </div>

      <p className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700">
        {pickText(assemblyData.excludedChamberNote, locale)}
      </p>

      {view === "2027" ? (
        <div className="space-y-4">
          {!assemblyData.election2027.resultsAvailable && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-sm text-amber-950 space-y-1.5">
              <p className="font-semibold">
                {strings.assembly.preElectionTitle}
              </p>
              <p className="text-xs leading-relaxed">
                {pickText(assemblyData.election2027.statusNote, locale)}
              </p>
              <p className="text-xs font-medium">
                {strings.assembly.totalSeatsLabel}: {assemblyData.totalSeats}{" "}
                {strings.common.seatsUnit} ·{" "}
                {formatIsoDate(assemblyData.election2027.electionDate, locale)}
              </p>
            </div>
          )}

          <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                {strings.assembly.regionalBreakdownTitle}
              </h2>
              <span className="text-xs font-semibold text-emerald-900">
                {assemblyData.totalSeats} {strings.common.seatsUnit}
              </span>
            </div>

            <ul className="space-y-2.5">
              {sortedRegions.map((region) => {
                const widthPct = Math.round(
                  (region.assemblySeats / assemblyData.totalSeats) * 100,
                );
                return (
                  <li key={region.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-800">
                        {pickText(region.name, locale)}{" "}
                        <span className="font-normal text-slate-500">
                          ({region.capital})
                        </span>
                      </span>
                      <span className="font-semibold text-slate-900">
                        {region.assemblySeats} {strings.common.seatsUnit}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-700"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {strings.assembly.partyBreakdownTitle}
              </h2>
              <p className="text-xs text-slate-600">
                {pickText(assemblyData.outgoingTerm.label, locale)} ·{" "}
                {formatIsoDate(assemblyData.outgoingTerm.electionDate, locale)}
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
              {assemblyData.totalSeats} {strings.common.seatsUnit}
            </span>
          </div>

          <ul className="space-y-2.5">
            {sortedOutgoingParties.map((row) => {
              const party = partyById.get(row.partyId);
              const pct = ((row.seats / assemblyData.totalSeats) * 100).toFixed(
                1,
              );
              const barWidth = Math.max(
                2,
                Math.round((row.seats / assemblyData.totalSeats) * 100),
              );

              return (
                <li key={row.partyId} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="min-w-0 font-semibold text-slate-900">
                      {party ? pickText(party.acronym, locale) : row.partyId}{" "}
                      <span className="font-normal text-slate-600">
                        — {party ? pickText(party.name, locale) : row.partyId}
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold text-slate-900">
                      {row.seats} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${barWidth}%`,
                        backgroundColor: party?.accentColor ?? "#047857",
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <DatasetMetaFooter
        source={activeSource}
        updatedAt={activeUpdatedAt}
      />
    </section>
  );
}
