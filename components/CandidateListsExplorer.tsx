"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronDownIcon,
  SortAzIcon,
  SwitchArrowsIcon,
} from "@/components/Icons";
import { useLanguage } from "@/components/LanguageProvider";
import {
  loadSavedBoundary,
  resolveBoundary,
  saveBoundary,
  type ResolvedBoundary,
} from "@/lib/boundarySelection";
import { geographyData, lists2027Data, partiesData } from "@/lib/data";
import { formatIsoDate, pickText, sortAlphabetical } from "@/lib/i18n";
import type { CandidateEntry, ElectionType } from "@/types/elections";

const MUNICIPAL_PREVIEW_LIMIT = 5;

export function CandidateListsExplorer() {
  const { locale, strings } = useLanguage();
  const [selected, setSelected] = useState<ResolvedBoundary | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [pickerRegion, setPickerRegion] = useState<string>("all");
  const [pickerDepartment, setPickerDepartment] = useState<string>("all");
  const [expandedListIds, setExpandedListIds] = useState<Record<string, boolean>>(
    {},
  );
  const [showAllCandidatesByList, setShowAllCandidatesByList] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    let resolved: ResolvedBoundary | null = null;
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const qType = params.get("type");
      const qId = params.get("id");
      if (
        (qType === "legislative" || qType === "municipal") &&
        typeof qId === "string" &&
        qId.length > 0
      ) {
        resolved = resolveBoundary({ type: qType, id: qId });
        if (resolved) {
          saveBoundary({ type: resolved.type, id: resolved.item.id });
        }
      }
      if (!resolved) {
        const saved = loadSavedBoundary();
        resolved = resolveBoundary(saved);
      }
    }
    if (resolved) {
      setSelected(resolved);
      setPickerRegion(resolved.item.regionId);
      if (resolved.type === "municipal") {
        setPickerDepartment(resolved.item.departmentId);
      } else {
        setPickerDepartment(resolved.item.departmentIds[0] ?? "all");
      }
    }
  }, []);

  const regionById = useMemo(
    () => new Map(geographyData.regions.map((r) => [r.id, r])),
    [],
  );
  const departmentById = useMemo(
    () => new Map(geographyData.departments.map((d) => [d.id, d])),
    [],
  );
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

  const pickerDepartments = useMemo(() => {
    const scoped =
      pickerRegion === "all"
        ? geographyData.departments
        : geographyData.departments.filter((d) => d.regionId === pickerRegion);
    return sortAlphabetical(scoped, (d) => pickText(d.name, locale), locale);
  }, [locale, pickerRegion]);

  const pickerBoundaries = useMemo(() => {
    const entries: Array<{
      key: string;
      type: ElectionType;
      id: string;
      label: string;
    }> = [];

    for (const con of geographyData.constituencies) {
      if (pickerRegion !== "all" && con.regionId !== pickerRegion) continue;
      if (
        pickerDepartment !== "all" &&
        !con.departmentIds.includes(pickerDepartment)
      ) {
        continue;
      }
      entries.push({
        key: `legislative:${con.id}`,
        type: "legislative",
        id: con.id,
        label: `${strings.lists.badgeLegislative} — ${pickText(con.name, locale)} (${con.seats} ${strings.common.seatsUnit})`,
      });
    }

    for (const mun of geographyData.municipalities) {
      if (pickerRegion !== "all" && mun.regionId !== pickerRegion) continue;
      if (pickerDepartment !== "all" && mun.departmentId !== pickerDepartment) {
        continue;
      }
      entries.push({
        key: `municipal:${mun.id}`,
        type: "municipal",
        id: mun.id,
        label: `${strings.lists.badgeMunicipal} — ${pickText(mun.name, locale)} (${mun.councilSeats} ${strings.common.seatsUnit})`,
      });
    }

    return sortAlphabetical(entries, (e) => e.label, locale);
  }, [
    locale,
    pickerDepartment,
    pickerRegion,
    strings.common.seatsUnit,
    strings.lists.badgeLegislative,
    strings.lists.badgeMunicipal,
  ]);

  const sortedParties = useMemo(
    () =>
      sortAlphabetical(
        partiesData.parties,
        (p) => pickText(p.acronym, locale),
        locale,
      ),
    [locale],
  );

  const listsForBoundary = useMemo(() => {
    if (!selected) return [];
    const matching = lists2027Data.lists.filter((list) => {
      if (selected.type === "legislative") {
        return (
          list.electionType === "legislative" &&
          list.constituencyId === selected.item.id
        );
      }
      return (
        list.electionType === "municipal" &&
        list.municipalityId === selected.item.id
      );
    });
    return sortAlphabetical(
      matching,
      (list) => {
        const party = partyById.get(list.partyId);
        return party ? pickText(party.acronym, locale) : list.partyId;
      },
      locale,
    );
  }, [locale, partyById, selected]);

  const handleSelectBoundary = (type: ElectionType, id: string) => {
    const next = resolveBoundary({ type, id });
    if (!next) return;
    saveBoundary({ type, id });
    setSelected(next);
    setSwitcherOpen(false);
    setExpandedListIds({});
    setShowAllCandidatesByList({});
    if (typeof window !== "undefined") {
      const nextUrl = `/lists/?type=${type}&id=${encodeURIComponent(id)}`;
      window.history.replaceState(null, "", nextUrl);
    }
  };

  const toggleAccordion = (listId: string) => {
    setExpandedListIds((prev) => ({
      ...prev,
      [listId]: !prev[listId],
    }));
  };

  const toggleShowAll = (listId: string) => {
    setShowAllCandidatesByList((prev) => ({
      ...prev,
      [listId]: !prev[listId],
    }));
  };

  const renderBoundarySelector = (isInlineSwitch: boolean) => (
    <div className="rounded-xl border border-[#BFC8C9] bg-white p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[#191C1E]">
          {strings.lists.selectBoundaryTitle}
        </h2>
        {isInlineSwitch && (
          <button
            type="button"
            onClick={() => setSwitcherOpen(false)}
            className="text-xs font-semibold text-[#003A3E] underline-offset-2 hover:underline"
          >
            {strings.lists.closeSwitcher}
          </button>
        )}
      </div>

      {!isInlineSwitch && (
        <p className="text-xs leading-relaxed text-[#404849]">
          {strings.lists.selectBoundaryPrompt}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label
            htmlFor="lists-region-select"
            className="block text-xs font-semibold text-[#404849]"
          >
            {strings.common.regionLabel}
          </label>
          <select
            id="lists-region-select"
            value={pickerRegion}
            onChange={(e) => {
              setPickerRegion(e.target.value);
              setPickerDepartment("all");
            }}
            className="min-h-[44px] w-full rounded-lg border border-[#BFC8C9] bg-white px-3 py-2 text-sm text-[#191C1E]"
          >
            <option value="all">{strings.common.allRegions}</option>
            {sortedRegions.map((region) => (
              <option key={region.id} value={region.id}>
                {pickText(region.name, locale)}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="lists-department-select"
            className="block text-xs font-semibold text-[#404849]"
          >
            {strings.common.departmentLabel}
          </label>
          <select
            id="lists-department-select"
            value={pickerDepartment}
            onChange={(e) => setPickerDepartment(e.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-[#BFC8C9] bg-white px-3 py-2 text-sm text-[#191C1E]"
          >
            <option value="all">{strings.common.allDepartments}</option>
            {pickerDepartments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {pickText(dept.name, locale)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="lists-boundary-select"
          className="block text-xs font-semibold text-[#404849]"
        >
          {strings.lists.chooseBoundaryLabel}
        </label>
        <select
          id="lists-boundary-select"
          value={selected ? `${selected.type}:${selected.item.id}` : ""}
          onChange={(e) => {
            const val = e.target.value;
            if (!val) return;
            const [type, id] = val.split(":");
            if ((type === "legislative" || type === "municipal") && id) {
              handleSelectBoundary(type, id);
            }
          }}
          className="min-h-[44px] w-full rounded-lg border border-[#BFC8C9] bg-white px-3 py-2 text-sm text-[#191C1E]"
        >
          <option value="">
            — {strings.lists.chooseBoundaryLabel} ({pickerBoundaries.length}) —
          </option>
          {pickerBoundaries.map((entry) => (
            <option key={entry.key} value={entry.key}>
              {entry.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  if (!selected) {
    return (
      <section aria-labelledby="lists-heading" className="space-y-4">
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#AC3400]">
            {strings.lists.eyebrow}
          </p>
          <h1
            id="lists-heading"
            className="font-editorial text-[28px] font-bold leading-tight text-[#191C1E]"
          >
            {strings.lists.title}
          </h1>
          <p className="text-sm text-[#404849]">{strings.lists.lead}</p>
        </div>

        {renderBoundarySelector(false)}

        <div className="rounded-xl border border-[#DCE2E4] bg-[#F2F4F6] p-4 space-y-1.5 text-xs text-[#404849]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold text-[#191C1E]">
              {strings.lists.awaitingTitle}
            </p>
            <span className="font-mono-meta text-[11px] text-[#003A3E]">
              {strings.lists.expectedReleaseLabel}:{" "}
              {formatIsoDate(lists2027Data.expectedOfficialReleaseDate, locale)}
            </span>
          </div>
          <p>{pickText(lists2027Data.statusNote, locale)}</p>
        </div>
      </section>
    );
  }

  const region = regionById.get(selected.item.regionId);
  const deptNames =
    selected.type === "legislative"
      ? selected.item.departmentIds
          .map((id) => {
            const d = departmentById.get(id);
            return d ? pickText(d.name, locale) : id;
          })
          .join(", ")
      : (() => {
          const d = departmentById.get(selected.item.departmentId);
          return d ? pickText(d.name, locale) : selected.item.departmentId;
        })();

  const seatCount =
    selected.type === "legislative"
      ? selected.item.seats
      : selected.item.councilSeats;

  const titleText =
    selected.type === "legislative"
      ? locale === "en"
        ? `${pickText(selected.item.name, locale)} ${strings.boundaries.constituencySuffix}`
        : `${strings.boundaries.constituencySuffix} · ${pickText(selected.item.name, locale)}`
      : locale === "en"
        ? `${pickText(selected.item.name, locale)} ${strings.boundaries.councilSuffix}`
        : `${strings.boundaries.councilSuffix} · ${pickText(selected.item.name, locale)}`;

  return (
    <section aria-labelledby="lists-heading" className="space-y-4">
      <div className="rounded-xl border border-[#BFC8C9] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${
              selected.type === "legislative"
                ? "bg-[#003A3E] text-white"
                : "bg-[#FFDBD0] text-[#5D1800]"
            }`}
          >
            {selected.type === "legislative"
              ? strings.lists.badgeLegislative
              : strings.lists.badgeMunicipal}
          </span>
          <span className="font-mono-meta text-xs font-medium uppercase text-[#404849]">
            {seatCount}{" "}
            {seatCount === 1
              ? strings.common.seatUnitSingular
              : strings.common.seatsUnit}{" "}
            · {listsForBoundary.length}{" "}
            {listsForBoundary.length === 1
              ? strings.common.listUnitSingular
              : strings.common.listsUnit}
          </span>
        </div>

        <div className="space-y-1">
          <h1
            id="lists-heading"
            className="font-editorial text-[26px] font-bold leading-tight text-[#191C1E]"
          >
            {titleText}
          </h1>
          <p className="text-sm text-[#404849]">
            {region ? pickText(region.name, locale) : selected.item.regionId}{" "}
            ({strings.boundaries.regionSuffix}) · {deptNames} (
            {strings.boundaries.departmentSuffix})
          </p>
        </div>

        <div className="border-t border-[#ECEEF0] pt-3">
          <button
            type="button"
            onClick={() => setSwitcherOpen((prev) => !prev)}
            aria-expanded={switcherOpen}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#BFC8C9] bg-white px-3.5 py-2 text-xs font-semibold text-[#003A3E] hover:bg-[#F7F9FB]"
          >
            <SwitchArrowsIcon className="h-4 w-4 shrink-0" />
            <span>
              {selected.type === "legislative"
                ? strings.lists.switchConstituency
                : strings.lists.switchCouncil}
            </span>
          </button>
        </div>
      </div>

      {switcherOpen && renderBoundarySelector(true)}

      <div className="rounded-xl border border-[#DCE2E4] bg-[#F2F4F6] p-4 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#191C1E]">
            <SortAzIcon className="h-4 w-4 text-[#003A3E] shrink-0" />
            <span>{strings.lists.sortBannerTitle}</span>
          </div>
          <time
            dateTime={lists2027Data.updatedAt}
            className="font-mono-meta text-xs text-[#404849]"
          >
            {formatIsoDate(lists2027Data.updatedAt, locale)}
          </time>
        </div>
        <p className="text-xs leading-relaxed text-[#404849]">
          {selected.type === "legislative"
            ? strings.lists.sortBannerBodyLegislative
            : strings.lists.sortBannerBodyMunicipal}{" "}
          {strings.common.sourceLabel}:{" "}
          {pickText(lists2027Data.source.label, locale)}.
        </p>
      </div>

      {listsForBoundary.length > 0 ? (
        <ul className="space-y-2.5">
          {listsForBoundary.map((list, idx) => {
            const party = partyById.get(list.partyId);
            const acronym = party ? pickText(party.acronym, locale) : list.partyId;
            const partyName = party
              ? pickText(party.name, locale)
              : pickText(list.listTitle, locale);
            const isExpanded = expandedListIds[list.id] ?? idx === 0;
            const showAll = showAllCandidatesByList[list.id] ?? false;

            const sortedCandidates = [...list.candidates].sort(
              (a, b) => a.order - b.order,
            );
            const titulars = sortedCandidates.filter(
              (c) => c.role === "titular",
            );
            const alternates = sortedCandidates.filter(
              (c) => c.role === "alternate",
            );
            const councillors = sortedCandidates.filter(
              (c) => c.role === "councillor",
            );

            const isMultiSeatCouncil =
              list.electionType === "municipal" ||
              (councillors.length > 0 &&
                councillors.length > MUNICIPAL_PREVIEW_LIMIT);
            const previewSource: CandidateEntry[] =
              councillors.length > 0 ? councillors : titulars;
            const visiblePreview =
              isMultiSeatCouncil && !showAll
                ? previewSource.slice(0, MUNICIPAL_PREVIEW_LIMIT)
                : previewSource;

            return (
              <li
                key={list.id}
                className="rounded-xl border border-[#BFC8C9] bg-white overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleAccordion(list.id)}
                  aria-expanded={isExpanded}
                  className="flex min-h-[56px] w-full items-center gap-3 px-4 py-3 text-left hover:bg-[#F7F9FB] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#003A3E]"
                >
                  <span className="font-mono-meta inline-flex shrink-0 items-center justify-center rounded-md border border-[#DCE2E4] bg-[#F2F4F6] px-2.5 py-1 text-xs font-bold text-[#003A3E]">
                    {acronym}
                  </span>
                  <span className="flex-1 min-w-0 text-sm sm:text-base font-bold leading-snug text-[#191C1E] break-words">
                    {partyName}
                  </span>
                  <ChevronDownIcon
                    className={`h-5 w-5 shrink-0 text-[#404849] transition-transform duration-150 ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="border-t border-[#ECEEF0] bg-[#F7F9FB] px-4 py-3 space-y-3">
                    {list.electionType === "municipal" ||
                    councillors.length > 0 ? (
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-[#404849]">
                          {strings.lists.previewHeading} (
                          {visiblePreview.length === previewSource.length
                            ? previewSource.length
                            : `1–${visiblePreview.length} / ${previewSource.length}`}
                          )
                        </p>
                        <ol className="space-y-1.5 text-sm text-[#191C1E]">
                          {visiblePreview.map((candidate) => (
                            <li
                              key={`${list.id}-${candidate.order}`}
                              className="flex items-baseline gap-2"
                            >
                              <span className="font-mono-meta w-6 shrink-0 text-xs text-[#404849]">
                                {candidate.order}.
                              </span>
                              <span
                                className={
                                  candidate.order === 1
                                    ? "font-bold text-[#191C1E]"
                                    : "font-normal text-[#191C1E]"
                                }
                              >
                                {candidate.fullName}
                                {candidate.order === 1 && (
                                  <span className="ml-1.5 font-normal text-xs text-[#404849]">
                                    ({strings.lists.listHeadTag})
                                  </span>
                                )}
                              </span>
                            </li>
                          ))}
                        </ol>
                        {previewSource.length > MUNICIPAL_PREVIEW_LIMIT && (
                          <button
                            type="button"
                            onClick={() => toggleShowAll(list.id)}
                            className="mt-1 inline-flex min-h-[44px] items-center rounded-lg border border-[#BFC8C9] bg-white px-3 py-1.5 text-xs font-semibold text-[#003A3E] hover:bg-[#EEF2F3]"
                          >
                            {showAll
                              ? strings.lists.showTopPreview
                              : `${strings.lists.showAllCandidates} (${previewSource.length})`}
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <p className="text-xs font-bold text-[#404849]">
                            {strings.lists.titularHeading} ({titulars.length})
                          </p>
                          <ol className="space-y-1 text-sm text-[#191C1E]">
                            {titulars.map((candidate) => (
                              <li
                                key={`${list.id}-t-${candidate.order}`}
                                className="flex items-baseline gap-2"
                              >
                                <span className="font-mono-meta w-6 shrink-0 text-xs text-[#404849]">
                                  {candidate.order}.
                                </span>
                                <span
                                  className={
                                    candidate.order === 1
                                      ? "font-semibold"
                                      : ""
                                  }
                                >
                                  {candidate.fullName}
                                </span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        {alternates.length > 0 && (
                          <div className="space-y-1.5 border-t border-[#DCE2E4] pt-2.5">
                            <p className="text-xs font-bold text-[#404849]">
                              {strings.lists.alternateHeading} (
                              {alternates.length})
                            </p>
                            <ol className="space-y-1 text-sm text-[#404849]">
                              {alternates.map((candidate) => (
                                <li
                                  key={`${list.id}-a-${candidate.order}`}
                                  className="flex items-baseline gap-2"
                                >
                                  <span className="font-mono-meta w-6 shrink-0 text-xs">
                                    {candidate.order}.
                                  </span>
                                  <span>{candidate.fullName}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#DCE2E4] bg-white p-4 space-y-2 text-sm text-[#191C1E]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">{strings.lists.awaitingTitle}</p>
              <span className="font-mono-meta rounded-md bg-[#FFDBD0] px-2 py-0.5 text-[11px] font-semibold text-[#5D1800]">
                {formatIsoDate(
                  lists2027Data.expectedOfficialReleaseDate,
                  locale,
                )}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#404849]">
              {pickText(lists2027Data.statusNote, locale)}
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#404849]">
              {strings.lists.registeredPartiesHeading} ({sortedParties.length})
            </h2>
            <ul className="space-y-2">
              {sortedParties.map((party) => (
                <li
                  key={party.id}
                  className="flex items-center gap-3 rounded-xl border border-[#BFC8C9] bg-white px-4 py-3"
                >
                  <span className="font-mono-meta inline-flex shrink-0 items-center justify-center rounded-md border border-[#DCE2E4] bg-[#F2F4F6] px-2.5 py-1 text-xs font-bold text-[#003A3E]">
                    {pickText(party.acronym, locale)}
                  </span>
                  <span className="flex-1 min-w-0 text-sm font-semibold leading-snug text-[#191C1E] break-words">
                    {pickText(party.name, locale)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
