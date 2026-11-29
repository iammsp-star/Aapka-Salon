"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { dateKey } from "@/lib/seed";
import { fmtTime, serviceNames } from "@/lib/utils";
import { Avatar, SectionHeader, StatusBadge } from "@/components/ui";
import { CalendarCheck, CheckCircle2, PlayCircle, RotateCcw, Users } from "lucide-react";
import type { Booking } from "@/lib/types";

export function TodayScreen() {
  const { state, dispatch, toast } = useStore();
  const lang = state.lang;
  const today = dateKey(new Date());

  const todays = useMemo(
    () =>
      state.bookings
        .filter((b) => b.date === today)
        .sort((a, b) => a.token_number - b.token_number),
    [state.bookings, today],
  );

  const total = todays.length;
  const online = todays.filter((b) => b.booking_type === "online").length;
  const walkin = todays.filter((b) => b.booking_type === "walk_in").length;

  const staff = state.users.filter((u) => u.role === "staff");

  // stylist live state
  const stylistState = (sid: string) => {
    const busy = todays.some((b) => b.stylist_id === sid && b.status === "in_progress");
    return busy ? "busy" : "free";
  };

  const advance = (b: Booking) => {
    if (b.status === "upcoming") {
      dispatch({ type: "UPDATE_BOOKING_STATUS", id: b.id, status: "in_progress" });
      toast(lang === "hi" ? `#${b.token_number} abhi chal raha` : `#${b.token_number} now in progress`);
    } else if (b.status === "in_progress") {
      dispatch({ type: "UPDATE_BOOKING_STATUS", id: b.id, status: "completed" });
      toast(lang === "hi" ? `#${b.token_number} complete` : `#${b.token_number} completed`);
    } else if (b.status === "completed") {
      dispatch({ type: "UPDATE_BOOKING_STATUS", id: b.id, status: "upcoming" });
      toast(lang === "hi" ? `#${b.token_number} wapas queue mein` : `#${b.token_number} back to queue`);
    }
  };

  return (
    <div className="space-y-4 pb-4">
      <header className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 text-white">
          <CalendarCheck className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-black leading-tight">{t("todaysBookings", lang)}</h1>
          <p className="text-[11px] text-ink-500">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}
          </p>
        </div>
      </header>

      {/* KPI header */}
      <div className="grid grid-cols-3 gap-2">
        <div className="card col-span-1 p-3">
          <p className="text-[10px] font-semibold text-ink-500">{t("todaysCustomers", lang)}</p>
          <p className="text-2xl font-black leading-tight">{total}</p>
        </div>
        <div className="card p-3">
          <p className="text-[10px] font-semibold text-ink-500">{t("booking", lang)}</p>
          <p className="text-2xl font-black leading-tight text-sky-600">{online}</p>
        </div>
        <div className="card p-3">
          <p className="text-[10px] font-semibold text-ink-500">{t("walkIn", lang)}</p>
          <p className="text-2xl font-black leading-tight text-amber-600">{walkin}</p>
        </div>
      </div>

      {/* Stylist status strip */}
      <section>
        <SectionHeader title={t("stylistStatus", lang)} />
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {staff.map((s) => {
            const st = stylistState(s.id);
            return (
              <div
                key={s.id}
                className="flex w-[104px] shrink-0 flex-col items-center gap-1 rounded-2xl border border-ink-300/70 bg-white p-2.5"
              >
                <Avatar name={s.name} color={s.avatar_color} size={36} />
                <p className="text-xs font-bold">{s.name}</p>
                <StatusBadge status={st} />
              </div>
            );
          })}
        </div>
      </section>

      {/* Chronological feed */}
      <section>
        <SectionHeader
          title={lang === "hi" ? "Aaj ka schedule" : "Today's schedule"}
          action={
            <span className="flex items-center gap-1 text-[10px] font-semibold text-ink-500">
              <Users className="h-3 w-3" /> {total}
            </span>
          }
        />
        <div className="space-y-2">
          {todays.length === 0 && (
            <div className="card p-6 text-center text-sm text-ink-500">
              {lang === "hi" ? "Aaj koi booking nahi" : "No bookings today"}
            </div>
          )}
          {todays.map((b) => {
            const cust = state.users.find((u) => u.id === b.customer_id);
            const st = staff.find((s) => s.id === b.stylist_id);
            const actionIcon =
              b.status === "upcoming" ? (
                <PlayCircle className="h-4 w-4" />
              ) : b.status === "in_progress" ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <RotateCcw className="h-4 w-4" />
              );
            const actionLabel =
              b.status === "upcoming"
                ? lang === "hi"
                  ? "Shuru"
                  : "Start"
                : b.status === "in_progress"
                  ? lang === "hi"
                    ? "Complete"
                    : "Complete"
                  : lang === "hi"
                    ? "Wapas"
                    : "Reopen";
            return (
              <div key={b.id} className="card flex items-center gap-3 p-3">
                <div className="flex w-12 shrink-0 flex-col items-center">
                  <span className="text-[11px] font-black text-ink-900">
                    {fmtTime(b.scheduled_time).split(" ")[0]}
                  </span>
                  <span className="text-[9px] font-semibold text-ink-500">
                    {fmtTime(b.scheduled_time).split(" ")[1]}
                  </span>
                </div>
                <div className="h-8 w-px bg-ink-100" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-sm font-bold">
                    #{b.token_number} {cust?.name ?? "—"}
                    {b.booking_type === "walk_in" && (
                      <span className="chip bg-amber-50 px-1.5 py-0.5 text-[8px] text-amber-700">
                        Walk-in
                      </span>
                    )}
                  </p>
                  <p className="truncate text-[11px] text-ink-500">
                    {serviceNames(b.service_ids, state.services, lang)}
                    {st ? ` · ${st.name}` : ` · ${t("any", lang)}`}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <StatusBadge status={b.status} />
                  {b.status !== "completed" && (
                    <button
                      onClick={() => advance(b)}
                      className="flex items-center gap-1 rounded-lg bg-ink-900 px-2 py-1 text-[10px] font-bold text-white active:scale-95"
                    >
                      {actionIcon}
                      {actionLabel}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}