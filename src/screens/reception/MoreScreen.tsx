"use client";

import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { Avatar } from "@/components/ui";
import { Receipt, Users, BarChart3, Settings, LogOut, ChevronRight } from "lucide-react";

export function MoreScreen() {
  const { state, dispatch } = useStore();
  const lang = state.lang;

  const items = [
    { icon: Receipt, label: t("billing", lang), desc: lang === "hi" ? "Bill + UPI receipt" : "Bill + UPI receipt" },
    { icon: Users, label: lang === "hi" ? "Customers" : "Customers", desc: lang === "hi" ? "Style history" : "Style history" },
    { icon: BarChart3, label: t("todaysEarning", lang), desc: lang === "hi" ? "Aaj ki kamai" : "Today's revenue" },
    { icon: Settings, label: t("settings", lang), desc: lang === "hi" ? "App settings" : "App settings" },
  ];

  return (
    <div className="space-y-4 pb-4">
      <header>
        <h1 className="text-lg font-black">{t("more", lang)}</h1>
      </header>

      <div className="card flex items-center gap-3 p-4">
        <Avatar name="Kiran" color="#64748b" size={48} />
        <div>
          <p className="text-sm font-bold">Kiran</p>
          <p className="text-[11px] text-ink-500">{t("reception", lang)} desk</p>
        </div>
      </div>

      <div className="card divide-y divide-ink-100">
        {items.map((it) => (
          <div key={it.label} className="flex items-center gap-3 p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-100 text-ink-700">
              <it.icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold">{it.label}</p>
              <p className="text-[11px] text-ink-500">{it.desc}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-ink-300" />
          </div>
        ))}
      </div>

      <button onClick={() => dispatch({ type: "LOGOUT" })} className="btn-ghost w-full text-rose-600">
        <LogOut className="h-4 w-4" /> {lang === "hi" ? "Logout" : "Log out"}
      </button>
    </div>
  );
}