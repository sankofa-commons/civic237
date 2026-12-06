"use client";

import { useMemo, useState } from "react";
import { SortAzIcon } from "@/components/Icons";
import { useLanguage } from "@/components/LanguageProvider";
import { assemblyData, geographyData, partiesData } from "@/lib/data";
import {
  formatIsoDate,
  formatPercent,
  pickText,
  sortAlphabetical,
} from "@/lib/i18n";

export function NationalAssemblyView() {
  const { locale, strings } = useLanguage();
  const [view, setView] = useState<"current" | "2027">("current");

  const partyById = useMemo(
    () => new Map(partiesData.parties.map((p) => [p.id, p])),
    [],
  );

  const sortedOutgoingParties = useMemo(
    () =>
      sortAlphabetical(
        assemblyData.outgoingTerm.partySeats,
        (row) => {
          const party = partyById.get(row.partyId);
          return party ? pickText(party.acronym, locale) : row.partyId;
        },
        locale,
      ),
    [locale, partyById],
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

  const activeSource =
    view === "current"
      ? assemblyData.outgoingTerm.source
      : assemblyData.election2027.source;
  const activeUpdatedAt =
    view === "current"
      ? assemblyData.outgoingTerm.updatedAt
      : assemblyData.election2027.updatedAt;

  return (
    <section aria-labelledby="assembly-heading" className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#AC3400]">
            {strings.assembly.eyebrow}
          </p>
          <span className="font-mono-meta text-[11px] font-medium text-[#404849]">
            {strings.assembly.seatsTag}
          </span>
        </div>
        <h1
          id="assembly-heading"
          className="font-editorial text-[28px] font-bold leading-tight tracking-tight text-[#191C1E]"
        >
          {strings.assembly.title}
        </h1>
        <p className="text-sm leading-relaxed text-[#404849]">
          {strings.assembly.lead} {pickText(assemblyData.excludedChamberNote, locale)}
        </p>
      </div>

      <div className="rounded-xl border border-[#BFC8C9] bg-[#F2F4F6] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#404849]">
          <p className="min-w-0">
            <span className="font-semibold text-[#191C1E]">
              {strings.common.sourceLabel}:
            </span>{" "}
            {pickText(activeSource.label, locale)}
          </p>
          <time
            dateTime={activeUpdatedAt}
            className="font-mono-meta shrink-0 text-[11px] text-[#404849]"
          >
            {formatIsoDate(activeUpdatedAt, locale)}
          </time>
        </div>

        <div
          role="group"
          aria-label={strings.assembly.title}
          className="grid grid-cols-2 gap-1 rounded-xl border border-[#DCE2E4] bg-white p-1"
        >
          <button
            type="button"
            onClick={() => setView("current")}
            aria-pressed={view === "current"}
            className={`min-h-[42px] rounded-lg px-2.5 py-2 text-xs sm:text-sm font-semibold transition-colors duration-100 ${
              view === "current"
                ? "bg-[#003A3E] text-white"
                : "text-[#404849] hover:text-[#191C1E]"
            }`}
          >
            {strings.assembly.tabCurrent}
          </button>
          <button
            type="button"
            onClick={() => setView("2027")}
            aria-pressed={view === "2027"}
            className={`min-h-[42px] rounded-lg px-2.5 py-2 text-xs sm:text-sm font-semibold transition-colors duration-100 ${
              view === "2027"
                ? "bg-[#003A3E] text-white"
                : "text-[#404849] hover:text-[#191C1E]"
            }`}
          >
            {strings.assembly.tab2027}
          </button>
        </div>
      </div>

      {view === "current" ? (
        <div className="rounded-xl border border-[#BFC8C9] bg-white p-4 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#ECEEF0] pb-2.5">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#191C1E]">
              <SortAzIcon className="h-4 w-4 text-[#003A3E] shrink-0" />
              <span>{strings.assembly.sortedTitle}</span>
            </div>
            <span className="font-mono-meta text-xs font-semibold text-[#404849]">
              {strings.assembly.totalLabel}: {assemblyData.totalSeats}
            </span>
          </div>

          <ul className="space-y-3.5">
            {sortedOutgoingParties.map((row) => {
              const party = partyById.get(row.partyId);
              const acronym = party
                ? pickText(party.acronym, locale)
                : row.partyId;
              const fullName = party
                ? pickText(party.name, locale)
                : row.partyId;
              const pctNumeric = (row.seats / assemblyData.totalSeats) * 100;
              const pctWidth = pctNumeric.toFixed(1);

              return (
                <li key={row.partyId} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="text-sm font-bold text-[#191C1E]">
                        {acronym}
                      </span>
                      <span className="ml-1.5 text-xs text-[#404849] break-words">
                        — {fullName}
                      </span>
                    </div>
                    <span className="font-mono-meta shrink-0 text-xs font-semibold text-[#191C1E]">
                      {row.seats}{" "}
                      {row.seats === 1
                        ? strings.common.seatUnitSingular
                        : strings.common.seatsUnit}{" "}
                      ({formatPercent(pctNumeric, locale)})
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECEEF0]">
                    <div
                      className={`h-full rounded-full bg-[#003A3E] ${
                        row.seats > 0 ? "min-w-[6px]" : ""
                      }`}
                      style={{ width: `${pctWidth}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <div className="space-y-4">
          {!assemblyData.election2027.resultsAvailable && (
            <div className="rounded-xl border border-[#F3D0B8] bg-[#FFF8F3] p-4 space-y-2 text-[#5D1800]">
              <p className="text-sm font-bold">
                {strings.assembly.preElectionTitle}
              </p>
              <p className="text-xs leading-relaxed">
                {pickText(assemblyData.election2027.statusNote, locale)}
              </p>
              <p className="font-mono-meta text-xs font-semibold">
                {strings.assembly.scheduledLabel}:{" "}
                {formatIsoDate(assemblyData.election2027.electionDate, locale)}{" "}
                · {assemblyData.election2027.totalSeats}{" "}
                {strings.common.seatsUnit}
              </p>
            </div>
          )}

          <div className="rounded-xl border border-[#BFC8C9] bg-white p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2 border-b border-[#ECEEF0] pb-2.5">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#191C1E]">
                <SortAzIcon className="h-4 w-4 text-[#003A3E] shrink-0" />
                <span>{strings.assembly.regionalBreakdownTitle}</span>
              </div>
              <span className="font-mono-meta text-xs font-semibold text-[#404849]">
                {assemblyData.totalSeats}
              </span>
            </div>

            <ul className="space-y-3">
              {sortedRegions.map((region) => {
                const pctNumeric =
                  (region.assemblySeats / assemblyData.totalSeats) * 100;
                const pctWidth = pctNumeric.toFixed(1);

                return (
                  <li key={region.id} className="space-y-1">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="min-w-0 font-bold text-[#191C1E]">
                        {pickText(region.name, locale)}{" "}
                        <span className="font-normal text-[#404849]">
                          ({region.capital})
                        </span>
                      </span>
                      <span className="font-mono-meta shrink-0 font-semibold text-[#191C1E]">
                        {region.assemblySeats} {strings.common.seatsUnit} (
                        {formatPercent(pctNumeric, locale)})
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECEEF0]">
                      <div
                        className={`h-full rounded-full bg-[#003A3E] ${
                          region.assemblySeats > 0 ? "min-w-[6px]" : ""
                        }`}
                        style={{ width: `${pctWidth}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
