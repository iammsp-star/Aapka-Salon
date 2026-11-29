"use client";

import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { Avatar } from "@/components/ui";
import { LogOut, RotateCcw, Volume2, Bell, Languages } from "lucide-react";

export function SettingsScreen() {
  const { state, dispatch, toast } = useStore();
  const lang = state.lang;

  const setLang = (l: Lang) => dispatch({ type: "SET_LANG", lang: l });

  return (
    <div className="space-y-4 pb-4">
      <header>
        <h1 className="text-lg font-black">{t("settings", lang)}</h1>
      </header>

      <div className="card divide-y divide-ink-100">
        <div className="flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-100 text-ink-700">
            <Languages className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">{lang === "hi" ? "Bhasha" : "Language"}</p>
            <p className="text-[11px] text-ink-500">English / Hinglish</p>
          </div>
          <div className="flex gap-1">
            {(["hi", "en"] as Lang[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`pill-tab ${
                  state.lang === l ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-700"
                }`}
              >
                {l === "hi" ? "Hinglish" : "English"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-100 text-ink-700">
            <Bell className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">WhatsApp alerts</p>
            <p className="text-[11px] text-ink-500">1 log bachega tab alert</p>
          </div>
          <span className="chip bg-emerald-50 text-emerald-700">{t("alertOn", lang)}</span>
        </div>

        <div className="flex items-center gap-3 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-100 text-ink-700">
            <Volume2 className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">{lang === "hi" ? "Sound" : "Sound"}</p>
            <p className="text-[11px] text-ink-500">{lang === "hi" ? "Token alert par beep" : "Beep on token alert"}</p>
          </div>
          <span className="chip bg-emerald-50 text-emerald-700">ON</span>
        </div>
      </div>

      <div className="card p-4">
        <p className="mb-2 text-xs font-bold text-ink-700">
          {lang === "hi" ? "Demo controls" : "Demo controls"}
        </p>
        <button
          onClick={() => {
            dispatch({ type: "RESET" });
            dispatch({ type: "LOGOUT" });
            toast(lang === "hi" ? "Demo reset ho gaya" : "Demo reset");
          }}
          className="btn-ghost w-full"
        >
          <RotateCcw className="h-4 w-4" /> {lang === "hi" ? "Demo reset karo" : "Reset demo data"}
        </button>
      </div>

      <div className="card flex items-center gap-3 p-4">
        <Avatar name="Salim Bhai" color="#0f172a" size={40} />
        <div className="flex-1">
          <p className="text-sm font-bold">Salim Bhai</p>
          <p className="text-[11px] text-ink-500">{t("owner", lang)}</p>
        </div>
        <button
          onClick={() => dispatch({ type: "LOGOUT" })}
          className="flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1.5 text-[11px] font-bold text-rose-600"
        >
          <LogOut className="h-3 w-3" /> {lang === "hi" ? "Logout" : "Logout"}
        </button>
      </div>
    </div>
  );
}