"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ChevronRightIcon, SearchIcon } from "@/components/Icons";
import { useLanguage } from "@/components/LanguageProvider";
import { saveBoundary } from "@/lib/boundarySelection";
import { geographyData, lists2027Data, siteMeta } from "@/lib/data";
import { formatIsoDate, pickText, sortAlphabetical } from "@/lib/i18n";
import type { ElectionType } from "@/types/elections";

interface BoundaryCardItem {
  type: ElectionType;
  id: string;
  title: string;
  subtitle: string;
  seats: number;
  listCount: number;
}

export function BoundariesExplorer() {
  const router = useRouter();
  const { locale, strings } = useLanguage();
  const [query, setQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [electionFilter, setElectionFilter] = useState<"all" | ElectionType>(
    "all",
  );

  const regionById = useMemo(
    () => new Map(geographyData.regions.map((r) => [r.id, r])),
    [],
  );

  const departmentById = useMemo(
    () => new Map(geographyData.departments.map((d) => [d.id, d])),
    [],
  );

  const departmentCountByRegion = useMemo(() => {
    const counts = new Map<string, number>();
    for (const dept of geographyData.departments) {
      counts.set(dept.regionId, (counts.get(dept.regionId) ?? 0) + 1);
    }
    return counts;
  }, []);

  const listCountByBoundary = useMemo(() => {
    const counts = new Map<string, number>();
    for (const list of lists2027Data.lists) {
      if (list.electionType === "legislative" && list.constituencyId) {
        const key = `legislative:${list.constituencyId}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      } else if (list.electionType === "municipal" && list.municipalityId) {
        const key = `municipal:${list.municipalityId}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
    return counts;
  }, []);

  const sortedRegions = useMemo(
    () =>
      sortAlphabetical(
        geographyData.regions,
        (r) => pickText(r.name, locale),
        locale,
      ),
    [locale],
  );

  const sortedDepartments = useMemo(() => {
    const scoped =
      selectedRegion === "all"
        ? geographyData.departments
        : geographyData.departments.filter((d) => d.regionId === selectedRegion);
    return sortAlphabetical(scoped, (d) => pickText(d.name, locale), locale);
  }, [locale, selectedRegion]);

  const handleRegionChange = (nextRegion: string) => {
    setSelectedRegion(nextRegion);
    setSelectedDepartment("all");
  };

  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase(locale);
    const items: BoundaryCardItem[] = [];

    const matchesQuery = (texts: string[]) => {
      if (!normalizedQuery) return true;
      return texts.some((value) =>
        value.toLocaleLowerCase(locale).includes(normalizedQuery),
      );
    };

    if (electionFilter === "all" || electionFilter === "legislative") {
      for (const con of geographyData.constituencies) {
        if (selectedRegion !== "all" && con.regionId !== selectedRegion) {
          continue;
        }
        if (
          selectedDepartment !== "all" &&
          !con.departmentIds.includes(selectedDepartment)
        ) {
          continue;
        }
        const region = regionById.get(con.regionId);
        const deptLabels = con.departmentIds.map((deptId) => {
          const dept = departmentById.get(deptId);
          return dept ? pickText(dept.name, locale) : deptId;
        });
        const regionName = region ? pickText(region.name, locale) : con.regionId;
        const searchable = [
          con.name.fr,
          con.name.en,
          region?.name.fr ?? "",
          region?.name.en ?? "",
          ...con.departmentIds.flatMap((id) => {
            const d = departmentById.get(id);
            return d ? [d.name.fr, d.name.en] : [];
          }),
        ];
        if (!matchesQuery(searchable)) continue;

        items.push({
          type: "legislative",
          id: con.id,
          title:
            locale === "en"
              ? `${pickText(con.name, locale)} ${strings.boundaries.constituencySuffix}`
              : `${strings.boundaries.constituencySuffix} · ${pickText(con.name, locale)}`,
          subtitle: `${regionName} (${strings.boundaries.regionSuffix}) · ${deptLabels.join(", ")}`,
          seats: con.seats,
          listCount: listCountByBoundary.get(`legislative:${con.id}`) ?? 0,
        });
      }
    }

    if (electionFilter === "all" || electionFilter === "municipal") {
      for (const mun of geographyData.municipalities) {
        if (selectedRegion !== "all" && mun.regionId !== selectedRegion) {
          continue;
        }
        if (
          selectedDepartment !== "all" &&
          mun.departmentId !== selectedDepartment
        ) {
          continue;
        }
        const region = regionById.get(mun.regionId);
        const dept = departmentById.get(mun.departmentId);
        const regionName = region ? pickText(region.name, locale) : mun.regionId;
        const deptName = dept ? pickText(dept.name, locale) : mun.departmentId;
        const searchable = [
          mun.name.fr,
          mun.name.en,
          region?.name.fr ?? "",
          region?.name.en ?? "",
          dept?.name.fr ?? "",
          dept?.name.en ?? "",
        ];
        if (!matchesQuery(searchable)) continue;

        items.push({
          type: "municipal",
          id: mun.id,
          title:
            locale === "en"
              ? `${pickText(mun.name, locale)} ${strings.boundaries.councilSuffix}`
              : `${strings.boundaries.councilSuffix} · ${pickText(mun.name, locale)}`,
          subtitle: `${regionName} · ${deptName}`,
          seats: mun.councilSeats,
          listCount: listCountByBoundary.get(`municipal:${mun.id}`) ?? 0,
        });
      }
    }

    return sortAlphabetical(items, (item) => item.title, locale);
  }, [
    departmentById,
    electionFilter,
    listCountByBoundary,
    locale,
    query,
    regionById,
    selectedDepartment,
    selectedRegion,
    strings.boundaries.constituencySuffix,
    strings.boundaries.councilSuffix,
    strings.boundaries.regionSuffix,
  ]);

  const activeDepartmentName =
    selectedDepartment !== "all"
      ? departmentById.get(selectedDepartment)
      : undefined;

  const resultsHeading = activeDepartmentName
    ? `${pickText(activeDepartmentName.name, locale)} — ${strings.boundaries.resultsHeadingAll}`
    : strings.boundaries.resultsHeadingAll;

  const handleOpenBoundary = (item: BoundaryCardItem) => {
    saveBoundary({ type: item.type, id: item.id });
    router.push(`/lists/?type=${item.type}&id=${encodeURIComponent(item.id)}`);
  };

  return (
    <section aria-labelledby="boundaries-heading" className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#AC3400]">
            {strings.boundaries.eyebrow}
          </p>
          <span className="font-mono-meta text-[11px] font-medium text-[#404849]">
            {strings.boundaries.liteTag}
          </span>
        </div>
        <h1
          id="boundaries-heading"
          className="font-editorial text-[28px] font-bold leading-tight tracking-tight text-[#191C1E]"
        >
          {strings.boundaries.title}
        </h1>
        <p className="text-sm leading-relaxed text-[#404849]">
          {strings.boundaries.lead}
        </p>
      </div>

      <div className="relative">
        <label htmlFor="boundary-search" className="sr-only">
          {strings.boundaries.searchPlaceholder}
        </label>
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#404849]" />
        <input
          id="boundary-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={strings.boundaries.searchPlaceholder}
          className="min-h-[44px] w-full rounded-xl border border-[#BFC8C9] bg-white pl-10 pr-12 py-2.5 text-sm text-[#191C1E] placeholder:text-[#596162] focus:border-[#003A3E] focus:outline-none focus:ring-1 focus:ring-[#003A3E]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={strings.common.clearSearch}
            className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-base font-semibold text-[#404849] hover:bg-[#F2F4F6]"
          >
            ×
          </button>
        )}
      </div>

      <div className="rounded-xl border border-[#BFC8C9] bg-white p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#191C1E]">
            {strings.boundaries.browseHeading}
          </h2>
          <span className="font-mono-meta text-xs text-[#404849]">
            {strings.boundaries.sortedAz}
          </span>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="explorer-region-select"
            className="block text-xs font-semibold text-[#404849]"
          >
            {strings.boundaries.stepRegion} ({geographyData.regions.length})
          </label>
          <select
            id="explorer-region-select"
            value={selectedRegion}
            onChange={(e) => handleRegionChange(e.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-[#BFC8C9] bg-white px-3 py-2 text-sm text-[#191C1E] focus:border-[#003A3E] focus:outline-none"
          >
            <option value="all">{strings.common.allRegions}</option>
            {sortedRegions.map((region) => {
              const deptCount = departmentCountByRegion.get(region.id) ?? 0;
              return (
                <option key={region.id} value={region.id}>
                  {pickText(region.name, locale)} ({deptCount}{" "}
                  {strings.boundaries.departmentsCountSuffix} ·{" "}
                  {region.assemblySeats} {strings.common.seatsUnit})
                </option>
              );
            })}
          </select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="explorer-department-select"
            className="block text-xs font-semibold text-[#404849]"
          >
            {strings.boundaries.stepDepartment}
          </label>
          <select
            id="explorer-department-select"
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-[#BFC8C9] bg-white px-3 py-2 text-sm text-[#191C1E] focus:border-[#003A3E] focus:outline-none"
          >
            <option value="all">{strings.common.allDepartments}</option>
            {sortedDepartments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {pickText(dept.name, locale)} ({dept.capital})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-[#404849]">
            {strings.boundaries.stepType}
          </span>
          <div
            role="group"
            aria-label={strings.boundaries.stepType}
            className="grid grid-cols-3 gap-1 rounded-xl border border-[#DCE2E4] bg-[#F2F4F6] p-1"
          >
            {(
              [
                { value: "all", label: strings.boundaries.filterAll },
                {
                  value: "legislative",
                  label: strings.boundaries.filterLegislative,
                },
                {
                  value: "municipal",
                  label: strings.boundaries.filterMunicipal,
                },
              ] as const
            ).map((option) => {
              const active = electionFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setElectionFilter(option.value)}
                  aria-pressed={active}
                  className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs sm:text-sm font-semibold transition-colors duration-100 ${
                    active
                      ? "bg-[#003A3E] text-white"
                      : "text-[#404849] hover:text-[#191C1E]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#191C1E]">
            {resultsHeading}
          </h2>
          <span className="font-mono-meta text-[11px] font-medium uppercase text-[#404849]">
            {results.length} {strings.boundaries.resultsShown}
          </span>
        </div>

        {results.length === 0 ? (
          <p className="rounded-xl border border-[#BFC8C9] bg-white p-4 text-sm text-[#404849]">
            {strings.common.noResults}
          </p>
        ) : (
          <ul className="space-y-2.5">
            {results.map((item) => (
              <li key={`${item.type}-${item.id}`}>
                <button
                  type="button"
                  onClick={() => handleOpenBoundary(item)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#BFC8C9] bg-white p-4 text-left transition-colors duration-100 hover:border-[#003A3E] hover:bg-[#F7F9FB] focus:outline-none focus:ring-2 focus:ring-[#003A3E]"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          item.type === "legislative"
                            ? "bg-[#003A3E] text-white"
                            : "bg-[#FFDBD0] text-[#5D1800]"
                        }`}
                      >
                        {item.type === "legislative"
                          ? strings.lists.badgeLegislative
                          : strings.lists.badgeMunicipal}
                      </span>
                      <span className="font-mono-meta text-xs text-[#404849]">
                        {item.seats}{" "}
                        {item.seats === 1
                          ? strings.common.seatUnitSingular
                          : strings.common.seatsUnit}{" "}
                        · {item.listCount}{" "}
                        {item.listCount === 1
                          ? strings.common.listUnitSingular
                          : strings.common.listsUnit}
                      </span>
                    </div>

                    <p className="text-base font-bold leading-snug text-[#191C1E]">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#404849]">{item.subtitle}</p>
                  </div>

                  <ChevronRightIcon className="h-5 w-5 shrink-0 text-[#404849]" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <aside className="rounded-xl border border-[#DCE2E4] bg-[#F2F4F6] p-4 text-xs text-[#404849] space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold text-[#191C1E]">
            {strings.boundaries.sourceCardTitle}
          </p>
          <time
            dateTime={geographyData.updatedAt}
            className="font-mono-meta text-[11px] text-[#404849]"
          >
            {formatIsoDate(geographyData.updatedAt, locale)}
          </time>
        </div>
        <p>
          <span className="font-semibold text-[#191C1E]">
            {strings.common.sourceLabel}:
          </span>{" "}
          {pickText(geographyData.source.label, locale)}
        </p>
        <p>
          <span className="font-semibold text-[#191C1E]">
            {strings.boundaries.coverageNoteLabel} (
            {geographyData.coverage.regionsIncluded}/
            {geographyData.coverage.regionsTotal}):
          </span>{" "}
          {pickText(geographyData.coverage.note, locale)}
        </p>
        <p>{pickText(siteMeta.election.excludedScopeNote, locale)}</p>
      </aside>
    </section>
  );
}
