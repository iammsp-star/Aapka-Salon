"use client";

import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  key: string;
  labelKey: string;
  icon: LucideIcon;
}

export function BottomNav({
  items,
  active,
  onSelect,
  lang,
}: {
  items: NavItem[];
  active: string;
  onSelect: (key: string) => void;
  lang: Lang;
}) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-ink-300/60 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-1.5 backdrop-blur">
      <ul className="flex items-stretch justify-around">
        {items.map(({ key, labelKey, icon: Icon }) => {
          const isActive = active === key;
          return (
            <li key={key} className="flex-1">
              <button
                onClick={() => onSelect(key)}
                className={`flex w-full flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition ${
                  isActive ? "text-brand-600" : "text-ink-500 hover:text-ink-700"
                }`}
              >
                <Icon
                  className="h-5 w-5"
                  strokeWidth={isActive ? 2.4 : 2}
                  fill={isActive ? "currentColor" : "none"}
                />
                {t(labelKey, lang)}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}