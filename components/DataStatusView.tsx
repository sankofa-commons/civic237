"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { siteMeta } from "@/lib/data";
import { formatIsoDate, pickText } from "@/lib/i18n";

const OFFLINE_CACHE_NAME = "civic237-offline-v1";
const OFFLINE_TIMESTAMP_KEY = "civic237_offline_cached_at";
const OFFLINE_ROUTES = ["/", "/lists/", "/assembly/", "/status/"];

export function DataStatusView() {
  const { locale, strings } = useLanguage();
  const [cacheState, setCacheState] = useState<
    "idle" | "saving" | "done" | "unsupported" | "error"
  >("idle");
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(OFFLINE_TIMESTAMP_KEY);
      if (saved) {
        setCachedAt(saved);
      }
    } catch {
      // Ignore storage failures.
    }
  }, []);

  const handleSaveOffline = async () => {
    if (typeof window === "undefined" || !("caches" in window)) {
      setCacheState("unsupported");
      return;
    }

    setCacheState("saving");
    try {
      const cache = await window.caches.open(OFFLINE_CACHE_NAME);
      await cache.addAll(OFFLINE_ROUTES);
      const now = new Date().toISOString();
      window.localStorage.setItem(OFFLINE_TIMESTAMP_KEY, now);
      setCachedAt(now);
      setCacheState("done");
    } catch {
      setCacheState("error");
    }
  };

  return (
    <section aria-labelledby="status-heading" className="space-y-4">
      <div className="space-y-1">
        <h1
          id="status-heading"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          {strings.status.title}
        </h1>
        <p className="text-sm text-slate-600">{strings.status.lead}</p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-2 text-xs text-slate-700">
        <h2 className="text-sm font-bold text-slate-900">
          {strings.status.projectScopeHeading}
        </h2>
        <p>
          <span className="font-semibold text-slate-900">
            {strings.status.electionDateLabel}:
          </span>{" "}
          {formatIsoDate(siteMeta.election.date, locale)} ·{" "}
          <span className="font-semibold text-slate-900">
            {strings.status.listsDateLabel}:
          </span>{" "}
          {formatIsoDate(siteMeta.election.candidateListsExpectedDate, locale)}
        </p>
        <p>{pickText(siteMeta.election.excludedScopeNote, locale)}</p>
        <p>{pickText(siteMeta.election.neutralityNotice, locale)}</p>
      </div>

      <div className="space-y-2.5">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">
          {strings.status.datasetsHeading}
        </h2>
        <ul className="space-y-2">
          {siteMeta.datasets.map((dataset) => (
            <li
              key={dataset.key}
              className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-1.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  {pickText(dataset.title, locale)}
                </h3>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-800 border border-slate-200">
                  {strings.datasetStatusLabels[dataset.status]}
                </span>
              </div>
              <p className="text-slate-700">
                {pickText(dataset.coverageNote, locale)}
              </p>
              <p className="text-slate-600">
                <span className="font-semibold text-slate-700">
                  {strings.common.sourceLabel}:
                </span>{" "}
                {pickText(dataset.source.label, locale)}
              </p>
              <p className="text-slate-600">
                <span className="font-semibold text-slate-700">
                  {strings.common.updatedLabel}:
                </span>{" "}
                <time dateTime={dataset.updatedAt}>
                  {formatIsoDate(dataset.updatedAt, locale)}
                </time>{" "}
                · <code className="text-[11px]">{dataset.file}</code>
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3.5 space-y-2.5 text-xs text-slate-800">
        <h2 className="text-sm font-bold text-slate-900">
          {strings.status.offlineHeading}
        </h2>
        <p>{pickText(siteMeta.offline.note, locale)}</p>
        <p>
          <span className="font-semibold">
            {strings.status.payloadLabel}:
          </span>{" "}
          ~{siteMeta.offline.estimatedInitialPayloadKb} KB
        </p>
        {cachedAt && (
          <p>
            <span className="font-semibold">
              {strings.status.cachedAtLabel}:
            </span>{" "}
            {formatIsoDate(cachedAt, locale)}
          </p>
        )}

        <button
          type="button"
          onClick={handleSaveOffline}
          disabled={cacheState === "saving"}
          className="rounded-md bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
        >
          {strings.status.offlineCacheAction}
        </button>

        {cacheState === "done" && (
          <p className="font-medium text-emerald-900">
            {strings.status.offlineCacheDone}
          </p>
        )}
        {cacheState === "unsupported" && (
          <p className="font-medium text-amber-900">
            {strings.status.offlineCacheUnsupported}
          </p>
        )}
        {cacheState === "error" && (
          <p className="font-medium text-red-800">
            {strings.status.offlineCacheError}
          </p>
        )}
      </div>
    </section>
  );
}
