"use client";

import { useMemo, useState } from "react";
import { DatasetMetaFooter } from "@/components/DatasetMetaFooter";
import { useLanguage } from "@/components/LanguageProvider";
import { geographyData } from "@/lib/data";
import { pickText, sortAlphabetical } from "@/lib/i18n";
import type { ElectionType } from "@/types/elections";

export function BoundariesExplorer() {
  const { locale, strings } = useLanguage();
  const [mode, setMode] = useState<ElectionType>("legislative");
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");

  const sortedRegions = useMemo(
    () =>
      sortAlphabetical(
        geographyData.regions,
        (r) => pickText(r.name, locale),
        locale,
      ),
    [locale],
  );

  const regionById = useMemo(
    () => new Map(geographyData.regions.map((r) => [r.id, r])),
    [],
  );

  const departmentById = useMemo(
    () => new Map(geographyData.departments.map((d) => [d.id, d])),
    [],
  );

  const sortedDepartments = useMemo(() => {
    const scoped =
      selectedRegion === "all"
        ? geographyData.departments
        : geographyData.departments.filter((d) => d.regionId === selectedRegion);
    return sortAlphabetical(scoped, (d) => pickText(d.name, locale), locale);
  }, [locale, selectedRegion]);

  const filteredConstituencies = useMemo(() => {
    const scoped = geographyData.constituencies.filter((c) => {
      if (selectedRegion !== "all" && c.regionId !== selectedRegion) {
        return false;
      }
      if (
        selectedDepartment !== "all" &&
        !c.departmentIds.includes(selectedDepartment)
      ) {
        return false;
      }
      return true;
    });
    return sortAlphabetical(scoped, (c) => pickText(c.name, locale), locale);
  }, [locale, selectedRegion, selectedDepartment]);

  const filteredMunicipalities = useMemo(() => {
    const scoped = geographyData.municipalities.filter((m) => {
      if (selectedRegion !== "all" && m.regionId !== selectedRegion) {
        return false;
      }
      if (
        selectedDepartment !== "all" &&
        m.departmentId !== selectedDepartment
      ) {
        return false;
      }
      return true;
    });
    return sortAlphabetical(scoped, (m) => pickText(m.name, locale), locale);
  }, [locale, selectedRegion, selectedDepartment]);

  const handleRegionChange = (nextRegion: string) => {
    setSelectedRegion(nextRegion);
    setSelectedDepartment("all");
  };

  return (
    <section aria-labelledby="boundaries-heading" className="space-y-4">
      <div className="space-y-1">
        <h1
          id="boundaries-heading"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          {strings.boundaries.title}
        </h1>
        <p className="text-sm text-slate-600">{strings.boundaries.lead}</p>
      </div>

      <div
        role="group"
        aria-label={strings.boundaries.title}
        className="grid grid-cols-2 gap-1 rounded-lg border border-slate-300 bg-white p-1"
      >
        <button
          type="button"
          onClick={() => setMode("legislative")}
          aria-pressed={mode === "legislative"}
          className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
            mode === "legislative"
              ? "bg-emerald-800 text-white"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          {strings.boundaries.modeLegislative}
        </button>
        <button
          type="button"
          onClick={() => setMode("municipal")}
          aria-pressed={mode === "municipal"}
          className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
            mode === "municipal"
              ? "bg-emerald-800 text-white"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          {strings.boundaries.modeMunicipal}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-white p-3">
        <label className="block text-xs font-semibold text-slate-700 space-y-1">
          <span>{strings.common.regionLabel}</span>
          <select
            value={selectedRegion}
            onChange={(e) => handleRegionChange(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm font-normal text-slate-900"
          >
            <option value="all">{strings.common.allRegions}</option>
            {sortedRegions.map((region) => (
              <option key={region.id} value={region.id}>
                {pickText(region.name, locale)} ({region.assemblySeats})
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-semibold text-slate-700 space-y-1">
          <span>{strings.common.departmentLabel}</span>
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm font-normal text-slate-900"
          >
            <option value="all">{strings.common.allDepartments}</option>
            {sortedDepartments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {pickText(dept.name, locale)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950 space-y-1">
        <p className="font-semibold">
          {strings.boundaries.coverageBanner}:{" "}
          {geographyData.coverage.regionsIncluded}/
          {geographyData.coverage.regionsTotal}{" "}
          {locale === "fr" ? "régions" : "regions"} ·{" "}
          {geographyData.coverage.departmentsIncluded}/
          {geographyData.coverage.departmentsTotal}{" "}
          {locale === "fr" ? "départements" : "departments"}
        </p>
        <p>{pickText(geographyData.coverage.note, locale)}</p>
      </div>

      {mode === "legislative" ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">
              {strings.boundaries.constituenciesHeading} (
              {filteredConstituencies.length})
            </h2>
          </div>

          {filteredConstituencies.length === 0 ? (
            <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
              {strings.common.noResults}
            </p>
          ) : (
            <ul className="space-y-2">
              {filteredConstituencies.map((con) => {
                const region = regionById.get(con.regionId);
                const deptNames = con.departmentIds
                  .map((id) => {
                    const dept = departmentById.get(id);
                    return dept ? pickText(dept.name, locale) : id;
                  })
                  .join(", ");

                return (
                  <li
                    key={con.id}
                    className="rounded-lg border border-slate-200 bg-white p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-slate-900">
                          {pickText(con.name, locale)}
                        </h3>
                        <p className="text-xs text-slate-600">
                          {region ? pickText(region.name, locale) : con.regionId}{" "}
                          · {strings.boundaries.departmentsCovered}: {deptNames}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900 border border-emerald-200">
                        {con.seats}{" "}
                        {con.seats === 1
                          ? strings.common.seatUnitSingular
                          : strings.common.seatsUnit}
                      </span>
                    </div>
                    {con.notes && (
                      <p className="mt-2 text-xs text-slate-600">
                        {pickText(con.notes, locale)}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">
            {strings.boundaries.municipalitiesHeading} (
            {filteredMunicipalities.length})
          </h2>

          {filteredMunicipalities.length === 0 ? (
            <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
              {strings.common.noResults}
            </p>
          ) : (
            <ul className="space-y-2">
              {filteredMunicipalities.map((mun) => {
                const region = regionById.get(mun.regionId);
                const dept = departmentById.get(mun.departmentId);
                return (
                  <li
                    key={mun.id}
                    className="rounded-lg border border-slate-200 bg-white p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-slate-900">
                          {pickText(mun.name, locale)}
                        </h3>
                        <p className="text-xs text-slate-600">
                          {region ? pickText(region.name, locale) : mun.regionId}{" "}
                          · {dept ? pickText(dept.name, locale) : mun.departmentId}
                        </p>
                        <p className="mt-1 text-[11px] font-medium text-slate-500">
                          {mun.kind === "commune_arrondissement"
                            ? strings.boundaries.kindArrondissement
                            : strings.boundaries.kindCommune}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 border border-slate-200">
                        {mun.councilSeats} {strings.common.councilSeatsUnit}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      <DatasetMetaFooter
        source={geographyData.source}
        updatedAt={geographyData.updatedAt}
      />
    </section>
  );
}
