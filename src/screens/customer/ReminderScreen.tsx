"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { addDays } from "@/lib/seed";
import { fmtDate, fmtTime, inr, serviceNames } from "@/lib/utils";
import { Avatar, SectionHeader } from "@/components/ui";
import { WhatsAppPreviewCard } from "@/components/WhatsApp";
import { Bell, CalendarClock, Scissors, Sparkles, Clock } from "lucide-react";
import type { Booking } from "@/lib/types";

export function ReminderScreen() {
  const { state, dispatch, toast } = useStore();
  const lang = state.lang;
  const customerId = state.currentUserId;

  const customer = state.users.find((u) => u.id === customerId)!;
  const staff = state.users.filter((u) => u.role === "staff");

  // Last completed visit
  const lastVisit = useMemo(() => {
    return (
      state.visits
        .filter((v) => v.customer_id === customerId)
        .sort((a, b) => (a.date < b.date ? 1 : -1))[0] ?? null
    );
  }, [state.visits, customerId]);

  const daysSince = lastVisit
    ? Math.floor((Date.now() - new Date(lastVisit.date).getTime()) / 86400000)
    : 0;

  const favStylist = lastVisit
    ? staff.find((s) => s.id === lastVisit.stylist_id) ?? staff[0]
    : staff[0];

  // Suggested quick slots (deterministic)
  const quickSlots = useMemo(() => {
    const mk = (offset: number, h: number, m: number) => {
      const d = addDays(new Date(), offset);
      d.setHours(h, m, 0, 0);
      return d;
    };
    return [mk(1, 18, 30), mk(3, 11, 0), mk(5, 17, 0)];
  }, []);

  const reminderMsg =
    lang === "hi"
      ? `${customer.name.split(" ")[0]} ji, ${lastVisit ? serviceNames(lastVisit.service_ids, state.services, "hi") : "haircut"} ko ${daysSince} din ho gaye ✂ Is hafte slot book karein? ${favStylist?.name ?? "Raju"} free hai.`
      : `${customer.name.split(" ")[0]} ji, it's been ${daysSince} days since your ${lastVisit ? serviceNames(lastVisit.service_ids, state.services, "en") : "haircut"} ✂ Book a slot this week? ${favStylist?.name ?? "Raju"} is free.`;

  const bookQuick = (d: Date) => {
    const token = state.dailyTokenCounter + 1;
    const booking: Booking = {
      id: "bk_" + Date.now(),
      token_number: token,
      customer_id: customerId,
      stylist_id: favStylist?.id ?? null,
      service_ids: lastVisit?.service_ids ?? ["svc1"],
      booking_type: "online",
      scheduled_time: d.toISOString(),
      date: d.toISOString().slice(0, 10),
      status: "upcoming",
      created_at: new Date().toISOString(),
    };
    dispatch({ type: "ADD_BOOKING", booking });
    dispatch({
      type: "PUSH_WHATSAPP",
      to: "+91 customer",
      message:
        lang === "hi"
          ? `Quick slot confirm! #${token} · ${fmtDate(d.toISOString())} ${fmtTime(d.toISOString())} · ${favStylist?.name}`
          : `Quick slot confirmed! #${token}`,
    });
    toast(lang === "hi" ? `Booked! Token #${token}` : `Booked! Token #${token}`);
  };

  return (
    <div className="space-y-4 pb-4">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Avatar name={customer.name} color={customer.avatar_color} size={40} />
          <div>
            <p className="text-sm font-bold leading-tight">
              {lang === "hi" ? "Namaste" : "Hi"}, {customer.name.split(" ")[0]} 👋
            </p>
            <p className="text-[11px] text-ink-500">{t("tagline", lang)}</p>
          </div>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
          <Bell className="h-5 w-5" />
        </div>
      </header>

      {/* WhatsApp reminder preview */}
      <WhatsAppPreviewCard
        title={lang === "hi" ? "WhatsApp reminder (preview)" : "WhatsApp reminder (preview)"}
        message={reminderMsg}
      />

      {/* Last time summary */}
      {lastVisit ? (
        <section>
          <SectionHeader title={t("lastTime", lang)} />
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between bg-ink-50 px-4 py-2">
              <span className="text-xs font-bold text-ink-700">
                {fmtDate(lastVisit.date)}
              </span>
              <span className="chip bg-white text-ink-500 shadow-card">
                {daysSince} {t("daysAgo", lang)}
              </span>
            </div>
            <div className="space-y-2 p-4">
              <div className="flex items-center gap-2">
                <Scissors className="h-4 w-4 text-brand-600" />
                <span className="text-sm font-semibold">
                  {serviceNames(lastVisit.service_ids, state.services, lang)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Avatar name={favStylist?.name ?? "Raju"} color={favStylist?.avatar_color} size={22} />
                <span className="text-sm text-ink-700">
                  {favStylist?.name} · {inr(lastVisit.amount)}
                </span>
              </div>
              {lastVisit.note_text && (
                <div className="rounded-xl bg-amber-50 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-amber-700">
                    {t("savedStyle", lang)}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-900">{lastVisit.note_text}</p>
                </div>
              )}
              {lastVisit.formula_code && (
                <p className="text-xs text-ink-500">
                  Formula: <span className="font-semibold">{lastVisit.formula_code}</span>
                </p>
              )}
            </div>
          </div>
        </section>
      ) : (
        <div className="card p-5 text-center text-sm text-ink-500">
          {lang === "hi" ? "Abhi tak koi visit nahi" : "No visits yet"}
        </div>
      )}

      {/* Quick pick slots */}
      <section>
        <SectionHeader
          title={t("quickSlots", lang)}
          action={
            <span className="flex items-center gap-1 text-[10px] font-semibold text-ink-500">
              <Sparkles className="h-3 w-3" /> {favStylist?.name}
            </span>
          }
        />
        <div className="grid grid-cols-1 gap-2">
          {quickSlots.map((d, i) => (
            <button
              key={i}
              onClick={() => bookQuick(d)}
              className="card flex items-center gap-3 p-3 text-left transition active:scale-[0.99]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <CalendarClock className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold">
                  {i === 0 ? (lang === "hi" ? "Kal" : "Tomorrow") : fmtDate(d.toISOString())}
                  {" · "}
                  {fmtTime(d.toISOString())}
                </p>
                <p className="flex items-center gap-1 text-[11px] text-ink-500">
                  <Clock className="h-3 w-3" /> {favStylist?.name} ·{" "}
                  {lang === "hi" ? "free" : "free"}
                </p>
              </div>
              <span className="chip bg-brand-600 text-white">{t("oneTapBook", lang)}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}