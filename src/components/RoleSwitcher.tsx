"use client";

import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import type { Role } from "@/lib/types";
import { User, ConciergeBell, Scissors, Crown, Languages } from "lucide-react";

const ROLES: { role: Role; icon: typeof User; color: string }[] = [
  { role: "customer", icon: User, color: "text-brand-600" },
  { role: "reception", icon: ConciergeBell, color: "text-sky-600" },
  { role: "staff", icon: Scissors, color: "text-emerald-600" },
  { role: "owner", icon: Crown, color: "text-amber-600" },
];

export function RoleSwitcher() {
  const { state, dispatch } = useStore();
  return (
    <div className="sticky top-0 z-30 border-b border-ink-300/50 bg-ink-50/90 px-3 py-2 backdrop-blur">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wider text-ink-500">
          {t("roleSwitcher", state.lang)}
        </span>
        <button
          onClick={() => dispatch({ type: "SET_LANG", lang: state.lang === "hi" ? "en" : "hi" })}
          className="flex items-center gap-1 rounded-full bg-white px-2 py-1 text-[10px] font-bold text-ink-700 shadow-card"
        >
          <Languages className="h-3 w-3" />
          {state.lang === "hi" ? "Hinglish" : "English"}
        </button>
      </div>
      <div className="flex gap-1.5">
        {ROLES.map(({ role, icon: Icon, color }) => {
          const active = state.currentRole === role;
          return (
            <button
              key={role}
              onClick={() => dispatch({ type: "SET_ROLE", role })}
              className={`flex flex-1 items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-bold transition ${
                active
                  ? "bg-ink-900 text-white shadow-card"
                  : "bg-white text-ink-700 shadow-card hover:bg-ink-100"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? "text-white" : color}`} />
              {t(role, state.lang)}
            </button>
          );
        })}
      </div>
    </div>
  );
}