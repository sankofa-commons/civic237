"use client";

import { formatIsoDate, pickText } from "@/lib/i18n";
import { useLanguage } from "@/components/LanguageProvider";
import type { DataSource } from "@/types/elections";

interface DatasetMetaFooterProps {
  source: DataSource;
  updatedAt: string;
  showAlphabeticalNotice?: boolean;
}

export function DatasetMetaFooter({
  source,
  updatedAt,
  showAlphabeticalNotice = true,
}: DatasetMetaFooterProps) {
  const { locale, strings } = useLanguage();

  return (
    <aside className="mt-6 rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-600 space-y-1.5">
      {showAlphabeticalNotice && (
        <p className="font-medium text-slate-800">
          {strings.common.alphabeticalNotice}
        </p>
      )}
      <p>
        <span className="font-semibold text-slate-700">
          {strings.common.sourceLabel}:
        </span>{" "}
        {pickText(source.label, locale)}
      </p>
      <p>
        <span className="font-semibold text-slate-700">
          {strings.common.updatedLabel}:
        </span>{" "}
        <time dateTime={updatedAt}>{formatIsoDate(updatedAt, locale)}</time>
      </p>
    </aside>
  );
}
