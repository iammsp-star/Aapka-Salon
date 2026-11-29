"use client";

import { useEffect, useMemo, useRef } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { fmtTime, inr, serviceNames } from "@/lib/utils";
import { Avatar, StatusBadge } from "@/components/ui";
import { Bell, BellRing, Clock, Users, Armchair } from "lucide-react";

export function QueueScreen() {
  const { state, dispatch, toast } = useStore();
  const lang = state.lang;
  const customerId = state.currentUserId;

  const staff = state.users.filter((u) => u.role === "staff");

  // My active/upcoming booking
  const myBooking = useMemo(() => {
    return state.bookings
      .filter((b) => b.customer_id === customerId && (b.status === "upcoming" || b.status === "in_progress"))
      .sort((a, b) => a.token_number - b.token_number)[0];
  }, [state.bookings, customerId]);

  // Live chairs = in_progress bookings
  const liveChairs = state.bookings.filter((b) => b.status === "in_progress");

  // Ordered queue for today = upcoming + in_progress sorted by token
  const queue = state.bookings
    .filter((b) => b.status === "in_progress" || b.status === "upcoming")
    .sort((a, b) => a.token_number - b.token_number);

  const peopleAhead = myBooking
    ? queue.filter((b) => b.token_number < myBooking.token_number).length
    : 0;

  const etaPerPerson = 20;
  const eta = Math.max(0, peopleAhead * etaPerPerson);

  // Fire WhatsApp alert when people_ahead === 1 (once per booking)
  const alertedRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (myBooking && peopleAhead === 1 && !myBooking.people_ahead_alerted && !alertedRef.current.has(myBooking.id)) {
      alertedRef.current.add(myBooking.id);
      const msg =
        lang === "hi"
          ? `Bas 1 log bachega! #${myBooking.token_number} aapka. Abhi taiyar ho jao.`
          : `Just 1 person ahead! #${myBooking.token_number} is yours. Get ready.`;
      dispatch({ type: "PUSH_WHATSAPP", to: "+91 customer", message: msg });
      dispatch({ type: "MARK_WHATSAPP", bookingId: myBooking.id });
      toast(lang === "hi" ? "WhatsApp alert bhej diya — 1 log bachega!" : "WhatsApp alert sent — 1 ahead!");
    }
  }, [myBooking, peopleAhead, lang, dispatch, toast]);

  const alertEnabled = myBooking ? !myBooking.people_ahead_alerted || peopleAhead > 1 : true;

  return (
    <div className="space-y-4 pb-4">
      <header className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-black leading-tight">{t("liveQueue", lang)}</h1>
          <p className="text-[11px] text-ink-500">Ghar se dekho, sahi time pe aao</p>
        </div>
      </header>

      {/* Hero status card */}
      {myBooking ? (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-brand-700 p-5 text-white shadow-float">
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
          <div className="absolute -bottom-8 -left-4 h-24 w-24 rounded-full bg-white/10" />
          <p className="text-xs font-semibold text-white/80">{t("yourToken", lang)}</p>
          <p className="mt-0.5 text-3xl font-black">
            #{myBooking.token_number}
            <span className="ml-2 align-middle text-sm font-semibold text-white/80">
              {serviceNames(myBooking.service_ids, state.services, lang)}
            </span>
          </p>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
              <Users className="h-4 w-4" />
              <span className="text-sm font-bold">
                {t("peopleAhead", lang)} {peopleAhead} {t("peopleAheadTail", lang)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
              <Clock className="h-4 w-4" />
              <span className="text-sm font-bold">
                {t("estWait", lang)} ~{eta} {t("min", lang)}
              </span>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-white/70">
            {fmtTime(myBooking.scheduled_time)} ·{" "}
            {myBooking.stylist_id
              ? staff.find((s) => s.id === myBooking.stylist_id)?.name
              : t("any", lang)}
          </p>
        </div>
      ) : (
        <div className="card p-5 text-center">
          <p className="text-sm font-semibold text-ink-700">
            {lang === "hi" ? "Aapka koi active token nahi" : "No active token"}
          </p>
          <p className="mt-1 text-xs text-ink-500">
            {lang === "hi" ? "Booking tab se slot book karo" : "Book a slot from the Booking tab"}
          </p>
        </div>
      )}

      {/* WhatsApp alert banner */}
      <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
        {alertEnabled ? <BellRing className="h-5 w-5 text-emerald-600" /> : <Bell className="h-5 w-5 text-ink-400" />}
        <div className="flex-1">
          <p className="text-xs font-bold text-emerald-800">{t("whatsappToggle", lang)}</p>
          <p className="text-[10px] text-emerald-700/70">
            {lang === "hi" ? "Auto WhatsApp alert enabled" : "Auto WhatsApp alert on"}
          </p>
        </div>
        <span
          className={`chip ${
            alertEnabled ? "bg-emerald-600 text-white" : "bg-ink-200 text-ink-600"
          }`}
        >
          {alertEnabled ? t("alertOn", lang) : "OFF"}
        </span>
      </div>

      {/* Live chairs */}
      <section>
        <h2 className="section-title mb-2 flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          {t("liveChairs", lang)}
        </h2>
        <div className="grid grid-cols-1 gap-2">
          {liveChairs.length === 0 && (
            <div className="card p-4 text-center text-xs text-ink-500">
              {lang === "hi" ? "Abhi koi chair busy nahi" : "No chairs busy right now"}
            </div>
          )}
          {liveChairs.map((b) => {
            const st = staff.find((s) => s.id === b.stylist_id);
            const cust = state.users.find((u) => u.id === b.customer_id);
            return (
              <div key={b.id} className="card flex items-center gap-3 p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Armchair className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">
                    {t("chair", lang)} {st?.chair_number ?? "?"} · {st?.name ?? "—"}
                  </p>
                  <p className="truncate text-[11px] text-ink-500">
                    #{b.token_number} {serviceNames(b.service_ids, state.services, lang)} ·{" "}
                    {cust?.name}
                  </p>
                </div>
                <StatusBadge status="in_progress" />
              </div>
            );
          })}
        </div>
      </section>

      {/* Queue list */}
      <section>
        <h2 className="section-title mb-2">
          {lang === "hi" ? "Line mein" : "In line"}
        </h2>
        <div className="space-y-2">
          {queue.map((b) => {
            const cust = state.users.find((u) => u.id === b.customer_id);
            const isMe = b.customer_id === customerId;
            const st = staff.find((s) => s.id === b.stylist_id);
            return (
              <div
                key={b.id}
                className={`flex items-center gap-3 rounded-2xl border p-3 transition ${
                  isMe
                    ? "border-brand-600 bg-brand-50 shadow-card"
                    : "border-ink-300/70 bg-white"
                }`}
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-black ${
                    isMe ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-700"
                  }`}
                >
                  #{b.token_number}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-sm font-bold">
                    {cust?.name ?? "—"}
                    {isMe && (
                      <span className="chip bg-brand-600 px-2 py-0.5 text-[9px] text-white">
                        {t("you", lang)}
                      </span>
                    )}
                  </p>
                  <p className="truncate text-[11px] text-ink-500">
                    {serviceNames(b.service_ids, state.services, lang)}
                    {st ? ` · ${st.name}` : ""}
                  </p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            );
          })}
        </div>
      </section>

      {myBooking && (
        <div className="card flex items-center gap-2 p-3">
          <Avatar name={state.users.find((u) => u.id === customerId)?.name ?? "Aap"} size={32} />
          <p className="text-[11px] text-ink-500">
            {lang === "hi"
              ? `Total ${inr(0)} · Token live update ho raha hai`
              : "Live token updates are on"}
          </p>
        </div>
      )}
    </div>
  );
}