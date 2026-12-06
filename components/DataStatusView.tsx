"use client";

import { useEffect, useState } from "react";
import { RefreshIcon, ShieldCheckIcon } from "@/components/Icons";
import { useLanguage } from "@/components/LanguageProvider";
import { siteMeta } from "@/lib/data";
import { formatIsoDate, pickText } from "@/lib/i18n";
import {
  checkOfflineCacheReady,
  LAST_CHECK_STORAGE_KEY,
  syncOfflineBundle,
} from "@/lib/offlineCache";

type CheckStatus = "idle" | "checking" | "up_to_date" | "offline" | "error";

export function DataStatusView() {
  const { locale, strings } = useLanguage();
  const [checkStatus, setCheckStatus] = useState<CheckStatus>("idle");
  const [cacheReady, setCacheReady] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [measuredKb, setMeasuredKb] = useState<number>(
    siteMeta.offline.estimatedInitialPayloadKb,
  );

  useEffect(() => {
    try {
      const savedCheck = window.localStorage.getItem(LAST_CHECK_STORAGE_KEY);
      if (savedCheck) {
        setLastCheckedAt(savedCheck);
      }
    } catch {
      // Ignore storage access errors.
    }

    const loadStatus = async () => {
      const ready = await checkOfflineCacheReady();
      setCacheReady(ready);

      if (typeof navigator === "undefined" || !navigator.storage?.estimate) {
        return;
      }
      try {
        const estimate = await navigator.storage.estimate();
        if (typeof estimate.usage === "number" && estimate.usage > 0) {
          setMeasuredKb(
            Math.max(
              siteMeta.offline.estimatedInitialPayloadKb,
              Math.round(estimate.usage / 1024),
            ),
          );
        }
      } catch {
        // Keep static payload estimate on unsupported browsers.
      }
    };

    void loadStatus();
  }, []);

  const handleCheckForUpdates = async () => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setCheckStatus("offline");
      return;
    }

    setCheckStatus("checking");
    try {
      const result = await syncOfflineBundle();
      if (!result.ok) {
        setCheckStatus("error");
        return;
      }

      const ready = await checkOfflineCacheReady();
      setCacheReady(ready);

      const nowIso = new Date().toISOString();
      try {
        window.localStorage.setItem(LAST_CHECK_STORAGE_KEY, nowIso);
      } catch {
        // Ignore storage write errors.
      }
      setLastCheckedAt(nowIso);
      setCheckStatus("up_to_date");
      window.dispatchEvent(new Event("civic237-cache-updated"));
    } catch {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setCheckStatus("offline");
      } else {
        setCheckStatus("error");
      }
    }
  };

  return (
    <section aria-labelledby="status-heading" className="space-y-4">
      <div className="space-y-1.5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#AC3400]">
          {strings.status.eyebrow}
        </p>
        <h1
          id="status-heading"
          className="font-editorial text-[28px] font-bold leading-tight tracking-tight text-[#191C1E]"
        >
          {strings.status.title}
        </h1>
        <p className="text-sm leading-relaxed text-[#404849]">
          {strings.status.lead}
        </p>
      </div>

      <div className="rounded-xl border border-[#BFC8C9] bg-white p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#191C1E]">
            {strings.status.cacheTitle}
          </h2>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              checkStatus === "checking"
                ? "bg-[#F2F4F6] text-[#404849]"
                : cacheReady
                  ? "bg-[#DCFCE7] text-[#0E441F]"
                  : "bg-[#F2F4F6] text-[#191C1E]"
            }`}
          >
            {checkStatus === "checking"
              ? strings.status.badgeChecking
              : cacheReady
                ? strings.status.badgeReady
                : strings.status.badgeOnlineOnly}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-[#404849]">
          <span className="font-mono-meta font-semibold text-[#191C1E]">
            ~{measuredKb} KB
          </span>{" "}
          {strings.status.storedLabel} · {strings.status.lastCheckedLabel}:{" "}
          <span className="font-mono-meta text-[#191C1E]">
            {lastCheckedAt
              ? formatIsoDate(lastCheckedAt, locale)
              : strings.status.neverChecked}
          </span>
        </p>

        <button
          type="button"
          onClick={handleCheckForUpdates}
          disabled={checkStatus === "checking"}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#003A3E] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-100 hover:bg-[#0F5257] disabled:opacity-60"
        >
          <RefreshIcon
            className={`h-4 w-4 shrink-0 ${
              checkStatus === "checking" ? "animate-spin" : ""
            }`}
          />
          <span>
            {checkStatus === "checking"
              ? strings.status.checkingUpdatesBtn
              : strings.status.checkUpdatesBtn}
          </span>
        </button>

        {checkStatus !== "idle" && checkStatus !== "checking" && (
          <p
            role="status"
            className={`rounded-lg px-3 py-2 text-xs font-medium ${
              checkStatus === "up_to_date"
                ? "bg-[#DCFCE7] text-[#0E441F]"
                : checkStatus === "offline"
                  ? "bg-[#FFDBD0] text-[#5D1800]"
                  : "bg-[#FFDAD6] text-[#93000A]"
            }`}
          >
            {checkStatus === "up_to_date"
              ? strings.status.checkResultUpToDate
              : checkStatus === "offline"
                ? strings.status.checkResultOffline
                : strings.status.checkResultError}
          </p>
        )}
      </div>

      <div className="rounded-xl border border-[#BFC8C9] bg-white p-4 space-y-3">
        <h2 className="text-base font-bold text-[#191C1E]">
          {strings.status.freshnessHeading}
        </h2>
        <ul className="divide-y divide-[#ECEEF0]">
          {siteMeta.datasets.map((dataset) => (
            <li
              key={dataset.key}
              className="py-3 first:pt-1 last:pb-1 space-y-1"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-sm font-bold text-[#191C1E]">
                    {pickText(dataset.title, locale)}
                  </p>
                  <p className="text-xs text-[#404849]">
                    {pickText(dataset.source.label, locale)}
                  </p>
                  <p className="text-xs text-[#404849]">
                    {pickText(dataset.coverageNote, locale)}
                  </p>
                </div>
                <div className="shrink-0 text-right space-y-1">
                  <time
                    dateTime={dataset.updatedAt}
                    className="font-mono-meta block text-xs font-medium text-[#191C1E]"
                  >
                    {formatIsoDate(dataset.updatedAt, locale)}
                  </time>
                  <span className="inline-block rounded-md bg-[#F2F4F6] px-2 py-0.5 text-[11px] font-semibold text-[#404849]">
                    {strings.datasetStatusLabels[dataset.status]}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-[#DCE2E4] bg-[#F2F4F6] p-4 space-y-2 text-xs text-[#404849]">
        <div className="flex items-center gap-2 text-sm font-bold text-[#191C1E]">
          <ShieldCheckIcon className="h-4 w-4 text-[#003A3E] shrink-0" />
          <h2>{strings.status.methodologyHeading}</h2>
        </div>
        <p className="leading-relaxed">
          {pickText(siteMeta.election.neutralityNotice, locale)}
        </p>
        <p className="leading-relaxed">
          {pickText(siteMeta.election.excludedScopeNote, locale)}
        </p>
        <p className="font-mono-meta text-[11px] text-[#191C1E]">
          {strings.status.electionDateLabel}:{" "}
          {formatIsoDate(siteMeta.election.date, locale)} ·{" "}
          {strings.status.listsDateLabel}:{" "}
          {formatIsoDate(siteMeta.election.candidateListsExpectedDate, locale)}
        </p>
      </div>
    </section>
  );
}
