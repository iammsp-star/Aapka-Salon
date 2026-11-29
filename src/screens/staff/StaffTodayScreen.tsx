"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { dateKey } from "@/lib/seed";
import { fmtTime, inr, serviceNames } from "@/lib/utils";
import { Avatar, SectionHeader, StatusBadge } from "@/components/ui";
import { CheckCircle2, Clock, Scissors, Wallet } from "lucide-react";

export function StaffTodayScreen() {
  const { state, dispatch, toast } = useStore();
  const lang = state.lang;

  const staff = state.users.filter((u) => u.role === "staff");
  const [stylistId, setStylistId] = useState(state.currentUserId);
  const me = staff.find((s) => s.id === stylistId) ?? staff[0];

  const today = dateKey(new Date());

  const myBookings = useMemo(
    () =>
      state.bookings
        .filter((b) => b.date === today && b.stylist_id === me?.id)
        .sort((a, b) => a.token_number - b.token_number),
    [state.bookings, today, me?.id],
  );

  const current = myBookings.find((b) => b.status === "in_progress");
  const upcoming = myBookings.filter((b) => b.status === "upcoming");
  const completed = myBookings.filter((b) => b.status === "completed");

  const todayInvoices = state.invoices.filter(
    (i) =>
      i.stylist_id === me?.id &&
      new Date(i.paid_at).toDateString() === new Date().toDateString(),
  );
  const earnedToday = todayInvoices.reduce((s, i) => s + i.total_amount, 0);

  const lastNoteFor = (cid: string) =>
    state.notes
      .filter((n) => n.customer_id === cid)
      .sort((a, b) => (a.visit_date < b.visit_date ? 1 : -1))[0] ?? null;

  const complete = (id: string) => {
    dispatch({ type: "UPDATE_BOOKING_STATUS", id, status: "completed" });
    toast(lang === "hi" ? "Service complete — billing ke liye ready" : "Service complete — ready for billing");
  };

  const startNext = (id: string) => {
    dispatch({ type: "UPDATE_BOOKING_STATUS", id, status: "in_progress" });
    toast(lang === "hi" ? "Abhi shuru" : "Started now");
  };

  if (!me) return null;

  return (
    <div className="space-y-4 pb-4">
      {/* Stylist switcher (demo) */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {staff.map((s) => {
          const active = s.id === me.id;
          return (
            <button
              key={s.id}
              onClick={() => setStylistId(s.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border py-1 pl-1 pr-3 text-xs font-bold transition ${
                active ? "border-brand-600 bg-brand-50 text-brand-700" : "border-ink-300 bg-white text-ink-700"
              }`}
            >
              <Avatar name={s.name} color={s.avatar_color} size={24} />
              {s.name}
            </button>
          );
        })}
      </div>

      {/* Counter header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-ink-900 to-ink-700 p-4 text-white shadow-float">
        <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/10" />
        <div className="flex items-center gap-3">
          <Avatar name={me.name} color={me.avatar_color} size={44} />
          <div className="ml-3">
            <p className="text-sm font-bold">
              {me.name} · {t("chair", lang)} {me.chair_number}
            </p>
            <p className="text-[11px] text-white/70">
              {t("today", lang)}: {myBookings.length} {t("customers", lang)}
            </p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <div className="flex-1 rounded-xl bg-white/10 p-2.5">
            <p className="text-[10px] text-white/70">{t("kamai", lang)} ({t("today", lang)})</p>
            <p className="text-lg font-black">{inr(earnedToday)}</p>
          </div>
          <div className="flex-1 rounded-xl bg-white/10 p-2.5">
            <p className="text-[10px] text-white/70">{t("total", lang)}</p>
            <p className="text-lg font-black">{myBookings.length}</p>
          </div>
        </div>
      </div>

      {/* ABHI card */}
      <section>
        <SectionHeader title={t("abhi", lang)} />
        {current ? (
          <CurrentCard
            booking={current}
            note={lastNoteFor(current.customer_id)}
            onComplete={() => complete(current.id)}
          />
        ) : (
          <div className="card p-5 text-center text-sm text-ink-500">
            {lang === "hi" ? "Abhi koi customer nahi" : "No current customer"}
          </div>
        )}
      </section>

      {/* Upcoming */}
      <section>
        <SectionHeader title={lang === "hi" ? "Agle customers" : "Upcoming"} />
        <div className="space-y-2">
          {upcoming.length === 0 && (
            <div className="card p-4 text-center text-xs text-ink-500">
              {lang === "hi" ? "Queue khaali hai" : "Queue empty"}
            </div>
          )}
          {upcoming.map((b, i) => {
            const cust = state.users.find((u) => u.id === b.customer_id);
            const note = lastNoteFor(b.customer_id);
            return (
              <div key={b.id} className="card p-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-100 text-xs font-black text-ink-700">
                    #{b.token_number}
                  </div>
                  <div className="ml-3 min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-sm font-bold">
                      {i === 0 && (
                        <span className="chip bg-brand-600 px-1.5 py-0.5 text-[8px] text-white">
                          {t("next", lang)}
                        </span>
                      )}
                      {cust?.name}
                    </p>
                    <p className="truncate text-[11px] text-ink-500">
                      {fmtTime(b.scheduled_time)} · {serviceNames(b.service_ids, state.services, lang)}
                    </p>
                  </div>
                  <button
                    onClick={() => startNext(b.id)}
                    className="flex items-center gap-1 rounded-lg bg-ink-900 px-2 py-1.5 text-[10px] font-bold text-white active:scale-95"
                  >
                    <Scissors className="h-3 w-3" />
                    {lang === "hi" ? "Shuru" : "Start"}
                  </button>
                </div>
                {note?.note_text && (
                  <p className="mt-2 rounded-lg bg-amber-50 px-2 py-1.5 text-[11px] text-ink-700">
                    📝 {note.note_text}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Completed */}
      {completed.length > 0 && (
        <section>
          <SectionHeader title={t("done", lang)} />
          <div className="space-y-2">
            {completed.map((b) => {
              const cust = state.users.find((u) => u.id === b.customer_id);
              return (
                <div key={b.id} className="flex items-center gap-3 rounded-2xl border border-ink-300/60 bg-white p-3 opacity-80">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-100 text-xs font-black text-ink-500">
                    #{b.token_number}
                  </div>
                  <div className="ml-3 min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink-700">{cust?.name}</p>
                    <p className="truncate text-[11px] text-ink-500">
                      {serviceNames(b.service_ids, state.services, lang)}
                    </p>
                  </div>
                  <StatusBadge status="completed" />
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );

  function CurrentCard({
    booking,
    note,
    onComplete,
  }: {
    booking: (typeof myBookings)[number];
    note: ReturnType<typeof lastNoteFor>;
    onComplete: () => void;
  }) {
    const cust = state.users.find((u) => u.id === booking.customer_id);
    return (
      <div className="relative overflow-hidden rounded-2xl border-2 border-brand-600 bg-brand-50 p-4 shadow-card">
        <div className="mb-2 flex items-center justify-between">
          <span className="chip animate-pulse-ring bg-brand-600 text-white">{t("abhi", lang)}</span>
          <span className="flex items-center gap-1 text-[11px] font-semibold text-ink-500">
            <Clock className="h-3 w-3" /> {fmtTime(booking.scheduled_time)}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Avatar name={cust?.name ?? "?"} color={cust?.avatar_color} size={44} />
          <div className="ml-3">
            <p className="text-base font-black">#{booking.token_number} {cust?.name}</p>
            <p className="text-xs text-ink-700">
              {serviceNames(booking.service_ids, state.services, lang)}
            </p>
          </div>
        </div>
        {note?.note_text && (
          <div className="mt-3 rounded-xl bg-white p-3 shadow-card">
            <p className="text-[10px] font-bold uppercase tracking-wide text-amber-600">
              {t("pichliBaar", lang)}
            </p>
            <p className="mt-0.5 text-sm text-ink-900">{note.note_text}</p>
          </div>
        )}
        <button onClick={onComplete} className="btn-primary mt-3 w-full">
          <CheckCircle2 className="h-4 w-4" /> {t("completeService", lang)}
        </button>
      </div>
    );
  }
}