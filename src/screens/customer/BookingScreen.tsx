"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { addDays, dateKey } from "@/lib/seed";
import { bookingTotal, fmtTime, inr, serviceNames } from "@/lib/utils";
import { Avatar, SectionHeader } from "@/components/ui";
import { ServiceIcon } from "@/components/ServiceIcon";
import { WhatsAppPreviewCard } from "@/components/WhatsApp";
import { Check, Clock, Lock, Sparkles, Wallet } from "lucide-react";
import type { Booking } from "@/lib/types";

const TIME_SLOTS = [
  { h: 17, m: 0 },
  { h: 17, m: 30 },
  { h: 18, m: 0 },
  { h: 18, m: 30 },
  { h: 19, m: 0 },
  { h: 19, m: 30 },
  { h: 20, m: 0 },
  { h: 20, m: 30 },
  { h: 21, m: 0 },
];

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function BookingScreen() {
  const { state, dispatch, toast } = useStore();
  const lang = state.lang;

  const stylists = state.users.filter((u) => u.role === "staff" && u.is_active);

  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [stylistId, setStylistId] = useState<string | null>(null); // null = Koi bhi
  const [dateOffset, setDateOffset] = useState(0);
  const [slot, setSlot] = useState<string | null>(null); // "17:00"
  const [advance, setAdvance] = useState(false);

  const total = bookingTotal(selectedServices, state.services);
  const customerId = state.currentUserId;

  const days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = addDays(new Date(), i);
        return { offset: i, key: dateKey(d), label: DAY_LABELS[d.getDay()], date: d.getDate() };
      }),
    [],
  );

  const selectedDate = days[dateOffset];

  // booked slots for selected date (deterministic: any booking that date occupies its hour:minute)
  const occupied = useMemo(() => {
    const set = new Set<string>();
    state.bookings
      .filter((b) => b.date === selectedDate.key && b.status !== "cancelled" && b.status !== "completed")
      .forEach((b) => {
        const d = new Date(b.scheduled_time);
        set.add(`${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`);
      });
    return set;
  }, [state.bookings, selectedDate.key]);

  const toggleService = (id: string) => {
    setSlot(null);
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const canBook = selectedServices.length > 0 && slot !== null;

  const doBooking = () => {
    if (!canBook || !slot) return;
    const [h, m] = slot.split(":").map(Number);
    const dt = new Date(selectedDate.key);
    dt.setHours(h, m, 0, 0);

    const token = state.dailyTokenCounter + 1;
    const booking: Booking = {
      id: "bk_" + Date.now(),
      token_number: token,
      customer_id: customerId,
      stylist_id: stylistId,
      service_ids: selectedServices,
      booking_type: "online",
      scheduled_time: dt.toISOString(),
      date: selectedDate.key,
      status: "upcoming",
      created_at: new Date().toISOString(),
    };
    dispatch({ type: "ADD_BOOKING", booking });

    const stylist = stylistId ? stylists.find((s) => s.id === stylistId) : null;
    const msg =
      lang === "hi"
        ? `Aapka slot book ho gaya! Token #${token} · ${serviceNames(selectedServices, state.services, lang)} · ${stylist ? stylist.name : "Koi bhi"} · ${fmtTime(dt.toISOString())}. Ghar se dekho, sahi time pe aao.`
        : `Slot booked! Token #${token} · ${serviceNames(selectedServices, state.services, lang)} · ${stylist ? stylist.name : "Any"} · ${fmtTime(dt.toISOString())}.`;
    dispatch({ type: "PUSH_WHATSAPP", to: "+91 customer", message: msg });

    toast(lang === "hi" ? t("slotBooked", lang) + ` · #${token}` : `Slot booked · #${token}`);
    setSelectedServices([]);
    setSlot(null);
    setAdvance(false);
  };

  return (
    <div className="space-y-4 pb-4">
      <header className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-black leading-tight">{t("book", lang)}</h1>
          <p className="text-[11px] text-ink-500">{t("tagline", lang)}</p>
        </div>
      </header>

      {/* Services */}
      <section>
        <SectionHeader title={t("selectServices", lang)} />
        <div className="grid grid-cols-2 gap-2">
          {state.services.map((s) => {
            const active = selectedServices.includes(s.id);
            return (
              <button
                key={s.id}
                onClick={() => toggleService(s.id)}
                className={`relative flex items-center gap-2 rounded-2xl border p-3 text-left transition ${
                  active
                    ? "border-brand-600 bg-brand-50 shadow-card"
                    : "border-ink-300 bg-white hover:bg-ink-50"
                }`}
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    active ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-700"
                  }`}
                >
                  <ServiceIcon name={s.icon} className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{lang === "hi" ? s.name_hi : s.name}</p>
                  <p className="text-[11px] text-ink-500">
                    {inr(s.price)} · {s.duration_mins}m
                  </p>
                </div>
                {active && (
                  <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Stylist */}
      <section>
        <SectionHeader title={t("selectStylist", lang)} />
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => {
              setStylistId(null);
              setSlot(null);
            }}
            className={`flex shrink-0 flex-col items-center gap-1 rounded-2xl border p-2.5 transition ${
              stylistId === null
                ? "border-brand-600 bg-brand-50"
                : "border-ink-300 bg-white"
            }`}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-ink-900 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="text-[11px] font-bold">{t("any", lang)}</span>
          </button>
          {stylists.map((s) => {
            const active = stylistId === s.id;
            return (
              <button
                key={s.id}
                onClick={() => {
                  setStylistId(s.id);
                  setSlot(null);
                }}
                className={`flex shrink-0 flex-col items-center gap-1 rounded-2xl border p-2.5 transition ${
                  active ? "border-brand-600 bg-brand-50" : "border-ink-300 bg-white"
                }`}
              >
                <Avatar name={s.name} color={s.avatar_color} size={44} />
                <span className="text-[11px] font-bold">{s.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Date strip */}
      <section>
        <SectionHeader title={t("selectDate", lang)} />
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {days.map((d) => {
            const active = dateOffset === d.offset;
            return (
              <button
                key={d.key}
                onClick={() => {
                  setDateOffset(d.offset);
                  setSlot(null);
                }}
                className={`flex w-14 shrink-0 flex-col items-center rounded-2xl border py-2 transition ${
                  active
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-ink-300 bg-white text-ink-700"
                }`}
              >
                <span className="text-[10px] font-semibold opacity-80">
                  {d.offset === 0 ? t("today", lang) : d.label}
                </span>
                <span className="text-base font-black">{d.date}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Time grid */}
      <section>
        <SectionHeader title={t("selectTime", lang)} />
        <div className="grid grid-cols-3 gap-2">
          {TIME_SLOTS.map((ts) => {
            const key = `${ts.h}:${String(ts.m).padStart(2, "0")}`;
            const isBooked = occupied.has(key);
            const active = slot === key;
            const label = fmtTime(
              (() => {
                const d = new Date(selectedDate.key);
                d.setHours(ts.h, ts.m, 0, 0);
                return d.toISOString();
              })(),
            );
            return (
              <button
                key={key}
                disabled={isBooked}
                onClick={() => setSlot(key)}
                className={`flex items-center justify-center gap-1 rounded-xl border py-2.5 text-xs font-bold transition ${
                  isBooked
                    ? "cursor-not-allowed border-ink-100 bg-ink-100 text-ink-300 line-through"
                    : active
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-ink-300 bg-white text-ink-700 hover:bg-ink-50"
                }`}
              >
                {isBooked ? <Lock className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Sticky summary */}
      <div className="fixed inset-x-0 bottom-[68px] z-30 mx-auto w-full max-w-md px-4">
        <div className="card animate-slide-up p-3 shadow-float">
          <div className="mb-2 flex items-center justify-between">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink-700">
                {selectedServices.length
                  ? serviceNames(selectedServices, state.services, lang)
                  : lang === "hi"
                    ? "Service chuno"
                    : "Select services"}
              </p>
              <p className="text-[10px] text-ink-500">
                {stylistId
                  ? stylists.find((s) => s.id === stylistId)?.name
                  : t("any", lang)}
                {slot ? ` · ${t("today", lang)}` : ""}
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-black leading-none">{inr(total)}</p>
              <p className="text-[10px] text-ink-500">{t("total", lang)}</p>
            </div>
          </div>
          <button
            onClick={() => setAdvance((v) => !v)}
            className="mb-2 flex w-full items-center gap-2 rounded-lg bg-ink-50 px-2 py-1.5 text-left"
          >
            <Wallet className="h-3.5 w-3.5 text-ink-500" />
            <span className="flex-1 text-[11px] font-semibold text-ink-700">
              {t("advancePay", lang)}
            </span>
            <span
              className={`flex h-4 w-7 items-center rounded-full p-0.5 transition ${
                advance ? "bg-brand-600" : "bg-ink-300"
              }`}
            >
              <span
                className={`h-3 w-3 rounded-full bg-white transition ${
                  advance ? "translate-x-3" : ""
                }`}
              />
            </span>
          </button>
          <button onClick={doBooking} disabled={!canBook} className="btn-primary w-full">
            {t("book", lang)} <span aria-hidden>→</span>
          </button>
        </div>
      </div>

      {advance && (
        <div className="pt-2">
          <WhatsAppPreviewCard
            title={lang === "hi" ? "Advance link (demo)" : "Advance link (demo)"}
            message={
              lang === "hi"
                ? `Aapka slot hold kar diya. Advance ${inr(Math.round(total * 0.3))} yahan pay karo → upi://aapkasalon@upi`
                : `Slot held. Pay advance ${inr(Math.round(total * 0.3))} → upi://aapkasalon@upi`
            }
          />
        </div>
      )}
    </div>
  );
}