"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  AssemblyIcon,
  BallotIcon,
  DataIcon,
  ExplorerIcon,
  ListsIcon,
} from "@/components/Icons";
import { useLanguage } from "@/components/LanguageProvider";
import { siteMeta } from "@/lib/data";
import { formatShortDayMonth, pickText } from "@/lib/i18n";
import {
  checkOfflineCacheReady,
  registerOfflineServiceWorker,
} from "@/lib/offlineCache";

function normalizePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = normalizePath(usePathname() ?? "/");
  const { locale, setLocale, strings } = useLanguage();
  const [cacheReady, setCacheReady] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);

    const refreshStatus = async () => {
      const ready = await checkOfflineCacheReady();
      const swControlled =
        typeof navigator !== "undefined" &&
        Boolean(navigator.serviceWorker?.controller);
      setCacheReady(ready || swControlled);
    };

    void registerOfflineServiceWorker().then(() => refreshStatus());

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleCacheUpdated = () => void refreshStatus();

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("civic237-cache-updated", handleCacheUpdated);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("civic237-cache-updated", handleCacheUpdated);
    };
  }, []);

  const latestDatasetDate = useMemo(() => {
    const dates = siteMeta.datasets.map((d) => d.updatedAt).sort();
    return dates[dates.length - 1] ?? siteMeta.election.date;
  }, []);

  const statusLabel = cacheReady
    ? strings.headerStatusReady
    : isOnline
      ? strings.headerStatusOnline
      : strings.headerStatusOffline;

  const navItems = [
    {
      href: "/",
      match: "/",
      label: strings.nav.explorer,
      Icon: ExplorerIcon,
    },
    {
      href: "/lists/",
      match: "/lists",
      label: strings.nav.lists,
      Icon: ListsIcon,
    },
    {
      href: "/assembly/",
      match: "/assembly",
      label: strings.nav.assembly,
      Icon: AssemblyIcon,
    },
    {
      href: "/status/",
      match: "/status",
      label: strings.nav.data,
      Icon: DataIcon,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FB] text-[#191C1E]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-[#003A3E] focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        {strings.common.skipToContent}
      </a>

      <header className="sticky top-0 z-30 border-b border-[#DCE2E4] bg-white">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-2 px-4 py-2.5">
          <Link
            href="/"
            className="min-w-0 flex items-center gap-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#003A3E]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F2F4F6] text-[#003A3E]">
              <BallotIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="font-editorial block text-lg font-bold leading-tight tracking-tight text-[#191C1E]">
                {strings.brandName}
              </span>
              <span
                className={`font-mono-meta block truncate text-[11px] font-medium leading-tight ${
                  cacheReady
                    ? "text-[#15652E]"
                    : isOnline
                      ? "text-[#404849]"
                      : "text-[#AC3400]"
                }`}
              >
                {formatShortDayMonth(latestDatasetDate, locale)} · {statusLabel}
              </span>
            </span>
          </Link>

          <div
            role="group"
            aria-label="Language / Langue"
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-[#BFC8C9] bg-[#F7F9FB] p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => setLocale("fr")}
              aria-pressed={locale === "fr"}
              className={`min-h-[38px] rounded-full px-3 py-1 transition-colors duration-100 whitespace-nowrap ${
                locale === "fr"
                  ? "bg-[#003A3E] text-white"
                  : "text-[#404849] hover:text-[#191C1E]"
              }`}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={`min-h-[38px] rounded-full px-3 py-1 transition-colors duration-100 whitespace-nowrap ${
                locale === "en"
                  ? "bg-[#003A3E] text-white"
                  : "text-[#404849] hover:text-[#191C1E]"
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-xl flex-1 px-4 pt-5 pb-24"
      >
        {children}

        <footer className="mt-8 border-t border-[#DCE2E4] pt-4 pb-2 text-center text-xs text-[#404849] space-y-1">
          <p className="font-medium text-[#191C1E]">
            {pickText(siteMeta.project.tagline, locale)}
          </p>
          <p>{strings.common.senateExcludedShort}</p>
          <p className="font-mono-meta text-[11px] text-[#404849]">
            {siteMeta.project.domain}
          </p>
        </footer>
      </main>

      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#DCE2E4] bg-white"
      >
        <div className="mx-auto grid max-w-xl grid-cols-4 gap-1 px-2 py-1.5">
          {navItems.map(({ href, match, label, Icon }) => {
            const active = pathname === match;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[48px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-semibold transition-colors duration-100 ${
                  active
                    ? "bg-[#EEF2F3] text-[#003A3E]"
                    : "text-[#404849] hover:bg-[#F7F9FB] hover:text-[#191C1E]"
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span className="max-w-full truncate">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
