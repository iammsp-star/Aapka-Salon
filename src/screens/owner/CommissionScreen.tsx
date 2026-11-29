"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { inr } from "@/lib/utils";
import { Avatar, SectionHeader } from "@/components/ui";
import { Send, Users, Wallet } from "lucide-react";

type Timeframe = "today" | "week" | "month";

export function CommissionScreen() {
  const { state, dispatch, toast } = useStore();
  const lang = state.lang;
  const [tf, setTf] = useState<Timeframe>("today");

  const staff = state.users.filter((u) => u.role === "staff");

  const invoices = useMemo(() => {
    const now = new Date();
    return state.invoices.filter((i) => {
      const d = new Date(i.paid_at);
      if (tf === "today") return d.toDateString() === now.toDateString();
      if (tf === "week") {
        const diff = (now.getTime() - d.getTime()) / 86400000;
        return diff <= 7;
      }
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
  }, [state.invoices, tf]);

  const rows = staff.map((s) => {
    const mine = invoices.filter((i) => i.stylist_id === s.id);
    const gross = mine.reduce((sum, i) => sum + i.total_amount, 0);
    const customers = mine.length;
    const commission = Math.round(gross * s.commission_rate);
    return { staff: s, gross, customers, commission };
  });

  const totalCommission = rows.reduce((s, r) => s + r.commission, 0);

  const sendWhatsApp = () => {
    rows.forEach((r) => {
      const msg =
        lang === "hi"
          ? `${r.staff.name} ji, aaj ki kamai: ${r.customers} customers Â· ${inr(r.gross)} gross Â· ${Math.round(r.staff.commission_rate * 100)}% = ${inr(r.commission)} commission. Shabaash! ðŸ’ª`
          : `${r.staff.name}, today: ${r.customers} customers Â· ${inr(r.gross)} gross Â· ${inr(r.commission)} commission.`;
      dispatch({ type: "PUSH_WHATSAPP", to: r.staff.phone, message: msg });
    });
    toast(
      lang === "hi"
        ? `${staff.length} staff ko WhatsApp bhej diya`
        : `Sent to ${staff.length} staff on WhatsApp`,
    );
  };

  const tabs: { key: Timeframe; label: string }[] = [
    { key: "today", label: t("today", lang) },
    { key: "week", label: t("thisWeek", lang) },
    { key: "month", label: t("month", lang) },
  ];

  return (
    <div className="space-y-4 pb-4">
      <header className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
          <Wallet className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-black leading-tight">{t("staffCommission", lang)}</h1>
          <p className="text-[11px] text-ink-500">
            {lang === "hi" ? "Auto-calculated, har bill pe" : "Auto-calculated on every bill"}
          </p>
        </div>
      </header>

      {/* Timeframe tabs */}
      <div className="flex gap-1.5 rounded-full bg-ink-100 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setTf(tab.key)}
            className={`pill-tab flex-1 ${
              tf === tab.key ? "bg-white text-ink-900 shadow-card" : "text-ink-500"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Payout cards */}
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.staff.id} className="card p-3.5">
            <div className="flex items-center gap-3">
              <Avatar name={r.staff.name} color={r.staff.avatar_color} size={40} />
              <div className="ml-3 min-w-0 flex-1">
                <p className="text-sm font-bold">{r.staff.name}</p>
                <p className="flex items-center gap-1 text-[11px] text-ink-500">
                  <Users className="h-3 w-3" /> {r.customers} {t("customers", lang)} Â·{" "}
                  {t("chair", lang)} {r.staff.chair_number}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-ink-500">{t("grossRevenue", lang)}</p>
                <p className="text-sm font-black">{inr(r.gross)}</p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2">
              <span className="text-[11px] font-semibold text-emerald-800">
                {Math.round(r.staff.commission_rate * 100)}% {t("netPayout", lang).toLowerCase()}
              </span>
              <span className="text-base font-black text-emerald-700">{inr(r.commission)}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Footer summary */}
      <div className="rounded-2xl bg-ink-900 p-4 text-white shadow-float">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-white/80">{t("totalCommission", lang)}</span>
          <span className="text-2xl font-black">{inr(totalCommission)}</span>
        </div>
      </div>

      <button onClick={sendWhatsApp} className="btn-primary w-full">
        <Send className="h-4 w-4" /> {t("sendWhatsApp", lang)}
      </button>

      {state.whatsappLog.length > 0 && (
        <section>
          <SectionHeader title={lang === "hi" ? "WhatsApp log (demo)" : "WhatsApp log (demo)"} />
          <div className="space-y-1.5">
            {state.whatsappLog.slice(0, 4).map((w) => (
              <div key={w.id} className="rounded-xl bg-emerald-50 p-2.5">
                <p className="text-[10px] font-bold text-emerald-700">To: {w.to}</p>
                <p className="text-[11px] text-ink-700">{w.message}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}