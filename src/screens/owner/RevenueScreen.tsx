"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { dateKey } from "@/lib/seed";
import { downloadFile, inr } from "@/lib/utils";
import { SectionHeader } from "@/components/ui";
import Chart from "@/components/WeeklyChart";
import { Banknote, Download, IndianRupee, Smartphone, TrendingUp, Users } from "lucide-react";

export function RevenueScreen() {
  const { state } = useStore();
  const lang = state.lang;
  const today = dateKey(new Date());

  const todaysInvoices = state.invoices.filter(
    (i) => new Date(i.paid_at).toDateString() === new Date().toDateString(),
  );
  const todaysBookings = state.bookings.filter((b) => b.date === today);

  const totalRevenue = todaysInvoices.reduce((s, i) => s + i.total_amount, 0);
  const cash = todaysInvoices.filter((i) => i.payment_method === "cash").reduce((s, i) => s + i.total_amount, 0);
  const upi = todaysInvoices.filter((i) => i.payment_method === "upi").reduce((s, i) => s + i.total_amount, 0);

  const online = todaysBookings.filter((b) => b.booking_type === "online").length;
  const walkin = todaysBookings.filter((b) => b.booking_type === "walk_in").length;

  // Weekly data: last 7 days, deterministic seed + today's live total
  const weekly = useMemo(() => {
    const labels = ["M", "T", "W", "T", "F", "S", "S"];
    const seedVals = [8200, 9600, 7400, 11200, 12800, 13600, 0];
    const arr = labels.map((label, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const isToday = dateKey(d) === today;
      return {
        label,
        value: isToday ? totalRevenue : seedVals[i],
        peak: false,
      };
    });
    const max = Math.max(...arr.map((a) => a.value));
    return arr.map((a) => ({ ...a, peak: a.value === max && max > 0 }));
  }, [totalRevenue, today]);

  const peakLabel = weekly.find((w) => w.peak)?.label;

  // Service-wise revenue today
  const serviceRev = useMemo(() => {
    const map: Record<string, number> = {};
    todaysInvoices.forEach((inv) => {
      inv.service_lines.forEach((l) => {
        map[l.name] = (map[l.name] ?? 0) + l.price;
      });
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [todaysInvoices]);

  const exportCsv = () => {
    const rows = [
      ["Invoice", "Customer", "Stylist", "Method", "Total"],
      ...todaysInvoices.map((i) => [
        i.id,
        state.users.find((u) => u.id === i.customer_id)?.name ?? "",
        state.users.find((u) => u.id === i.stylist_id)?.name ?? "",
        i.payment_method,
        String(i.total_amount),
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    downloadFile(`aapka-salon-${today}.csv`, csv);
  };

  return (
    <div className="space-y-4 pb-4">
      <header className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-white">
          <TrendingUp className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-black leading-tight">{t("todaysEarning", lang)}</h1>
          <p className="text-[11px] text-ink-500">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}
          </p>
        </div>
      </header>

      {/* Hero revenue */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500 to-brand-600 p-5 text-white shadow-float">
        <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/10" />
        <div className="absolute -bottom-10 -left-6 h-28 w-28 rounded-full bg-white/10" />
        <p className="text-xs font-semibold text-white/80">{t("todaysEarning", lang)}</p>
        <p className="mt-0.5 text-4xl font-black">{inr(totalRevenue)}</p>
        <div className="mt-3 flex gap-2">
          <div className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold">
            <Banknote className="h-3.5 w-3.5" /> {t("cash", lang)} {inr(cash)}
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold">
            <Smartphone className="h-3.5 w-3.5" /> {t("upi", lang)} {inr(upi)}
          </div>
        </div>
      </div>

      {/* Footfall */}
      <div className="grid grid-cols-3 gap-2">
        <div className="card p-3">
          <Users className="mb-1 h-4 w-4 text-ink-500" />
          <p className="text-[10px] font-semibold text-ink-500">{t("footfall", lang)}</p>
          <p className="text-xl font-black leading-tight">{todaysBookings.length}</p>
        </div>
        <div className="card p-3">
          <p className="text-[10px] font-semibold text-ink-500">{t("booking", lang)}</p>
          <p className="text-xl font-black leading-tight text-sky-600">{online}</p>
        </div>
        <div className="card p-3">
          <p className="text-[10px] font-semibold text-ink-500">{t("walkIn", lang)}</p>
          <p className="text-xl font-black leading-tight text-amber-600">{walkin}</p>
        </div>
      </div>

      {/* Weekly chart */}
      <section className="card p-4">
        <SectionHeader
          title={t("weeklyChart", lang)}
          action={<span className="chip bg-emerald-50 text-emerald-700">{peakLabel ? `${peakLabel} ↑` : ""}</span>}
        />
        <Chart data={weekly} />
        {peakLabel && (
          <p className="mt-1 text-center text-[11px] text-ink-500">
            {lang === "hi"
              ? `Is hafte ${peakLabel} sabse zyada`
              : `${peakLabel} is the peak day`}
          </p>
        )}
      </section>

      {/* Service-wise */}
      <section className="card p-4">
        <SectionHeader
          title={t("serviceRevenue", lang)}
          action={
            <button onClick={exportCsv} className="flex items-center gap-1 text-[11px] font-bold text-brand-600">
              <Download className="h-3 w-3" /> {t("export", lang)}
            </button>
          }
        />
        <div className="space-y-2.5">
          {serviceRev.length === 0 && (
            <p className="py-4 text-center text-xs text-ink-500">
              {lang === "hi" ? "Abhi koi bill nahi" : "No bills yet"}
            </p>
          )}
          {serviceRev.map((s, i) => {
            const pct = totalRevenue ? (s.value / totalRevenue) * 100 : 0;
            return (
              <div key={s.name}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-ink-700">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-ink-100 text-[9px] font-black text-ink-500">
                      {i + 1}
                    </span>
                    {s.name}
                  </span>
                  <span className="font-bold">{inr(s.value)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-ink-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}