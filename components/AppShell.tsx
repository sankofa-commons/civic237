"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { pickText } from "@/lib/i18n";
import { siteMeta } from "@/lib/data";
import { useLanguage } from "@/components/LanguageProvider";

function normalizePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = normalizePath(usePathname() ?? "/");
  const { locale, setLocale, strings } = useLanguage();

  const navItems = [
    { href: "/", match: "/", label: strings.nav.boundaries },
    { href: "/lists/", match: "/lists", label: strings.nav.lists },
    { href: "/assembly/", match: "/assembly", label: strings.nav.assembly },
    { href: "/status/", match: "/status", label: strings.nav.status },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-emerald-800 focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        {strings.common.skipToContent}
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-3 sm:px-4">
          <div className="flex items-center justify-between gap-2 py-2.5">
            <Link
              href="/"
              className="min-w-0 flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-emerald-700 rounded"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-1.5 shrink-0 rounded-full bg-gradient-to-b from-emerald-700 via-red-600 to-amber-400"
              />
              <span className="min-w-0">
                <span className="block text-base font-bold tracking-tight text-slate-900 leading-tight">
                  {strings.brandName}
                </span>
                <span className="block truncate text-[11px] text-slate-600 leading-tight">
                  {strings.electionSubtitle}
                </span>
              </span>
            </Link>

            <div
              role="group"
              aria-label="Language / Langue"
              className="inline-flex shrink-0 rounded-md border border-slate-300 bg-slate-100 p-0.5 text-xs font-semibold"
            >
              <button
                type="button"
                onClick={() => setLocale("fr")}
                aria-pressed={locale === "fr"}
                className={`px-2.5 py-1 rounded transition-colors ${
                  locale === "fr"
                    ? "bg-emerald-800 text-white"
                    : "text-slate-700 hover:text-slate-900"
                }`}
              >
                FR
              </button>
              <button
                type="button"
                onClick={() => setLocale("en")}
                aria-pressed={locale === "en"}
                className={`px-2.5 py-1 rounded transition-colors ${
                  locale === "en"
                    ? "bg-emerald-800 text-white"
                    : "text-slate-700 hover:text-slate-900"
                }`}
              >
                EN
              </button>
            </div>
          </div>

          <nav
            aria-label="Primary"
            className="grid grid-cols-4 gap-1 border-t border-slate-100 py-1.5"
          >
            {navItems.map((item) => {
              const active = pathname === item.match;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`min-w-0 truncate rounded-md px-1.5 py-2 text-center text-xs sm:text-sm font-medium transition-colors ${
                    active
                      ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-700/30"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-3xl flex-1 px-3 py-4 sm:px-4 sm:py-6"
      >
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-3 py-4 sm:px-4 text-xs text-slate-600 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-slate-800">
              {pickText(siteMeta.project.tagline, locale)}
            </p>
            <p className="text-slate-500">{siteMeta.project.domain}</p>
          </div>
          <p>{strings.common.senateExcludedShort}</p>
        </div>
      </footer>
    </div>
  );
}
