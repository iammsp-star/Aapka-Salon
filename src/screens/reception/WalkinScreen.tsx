"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { fmtDate, inr, serviceNames } from "@/lib/utils";
import { Avatar } from "@/components/ui";
import { ServiceIcon } from "@/components/ServiceIcon";
import { WhatsAppPreviewCard } from "@/components/WhatsApp";
import { BadgeCheck, Clock, Search, UserPlus, Zap } from "lucide-react";
import type { Booking } from "@/lib/types";

export function WalkinScreen() {
  const { state, dispatch, toast } = useStore();
  const lang = state.lang;

  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [serviceIds, setServiceIds] = useState<string[]>(["svc1"]);
  const [confirmed, setConfirmed] = useState(false);

  const staff = state.users.filter((u) => u.role === "staff");

  // lookup existing customer
  const matched = useMemo(() => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 4) return null;
    return (
      state.users.find(
        (u) => u.role === "customer" && u.phone.replace(/\D/g, "").endsWith(digits.slice(-4)),
      ) ?? null
    );
  }, [phone, state.users]);

  const lastVisitFor = (cid: string) =>
    state.visits
      .filter((v) => v.customer_id === cid)
      .sort((a, b) => (a.date < b.date ? 1 : -1))[0] ?? null;

  // fastest free stylist = not busy now, else soonest
  const fastest = useMemo(() => {
    const todays = state.bookings.filter(
      (b) => b.date === new Date().toISOString().slice(0, 10),
    );
    const scored = staff.map((s) => {
      const busy = todays.some((b) => b.stylist_id === s.id && b.status === "in_progress");
      return { s, busy };
    });
    const free = scored.find((x) => !x.busy);
    return free ?? scored[0];
  }, [state.bookings, staff]);

  const toggleService = (id: string) => {
    setServiceIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
    setConfirmed(false);
  };

  const addToQueue = () => {
    if (serviceIds.length === 0) return;
    let customerId: string;
    if (matched) {
      customerId = matched.id;
    } else {
      const newCust = {
        id: "c_" + Date.now(),
        name: name.trim() || "Guest",
        phone: phone.trim() || "+91 00000 00000",
        role: "customer" as const,
        commission_rate: 0,
        chair_number: null,
        is_active: true,
        avatar_color: "#64748b",
      };
      dispatch({ type: "ADD_CUSTOMER", user: newCust });
      customerId = newCust.id;
    }

    const token = state.dailyTokenCounter + 1;
    const dt = new Date();
    dt.setMinutes(dt.getMinutes() + 5);
    const booking: Booking = {
      id: "bk_" + Date.now(),
      token_number: token,
      customer_id: customerId,
      stylist_id: fastest?.s.id ?? null,
      service_ids: serviceIds,
      booking_type: "walk_in",
      scheduled_time: dt.toISOString(),
      date: dt.toISOString().slice(0, 10),
      status: "upcoming",
      created_at: new Date().toISOString(),
    };
    dispatch({ type: "ADD_BOOKING", booking });

    const msg =
      lang === "hi"
        ? `Aap line mein ho! Token #${token} · ${serviceNames(serviceIds, state.services, lang)} · ${fastest?.s.name}. Live queue yahan dekho → aapkasalon.app/q/${token}`
        : `You're in line! Token #${token} · ${serviceNames(serviceIds, state.services, lang)}. Track live → aapkasalon.app/q/${token}`;
    dispatch({ type: "PUSH_WHATSAPP", to: phone || "+91 customer", message: msg });

    setConfirmed(true);
    toast(lang === "hi" ? `Token #${token} — line mein daal diya` : `Token #${token} added to line`);
  };

  const reset = () => {
    setPhone("");
    setName("");
    setServiceIds(["svc1"]);
    setConfirmed(false);
  };

  if (confirmed) {
    return (
      <div className="space-y-4 pb-4">
        <header className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <BadgeCheck className="h-5 w-5" />
          </div>
          <h1 className="text-lg font-black">{t("walkInEntry", lang)}</h1>
        </header>
        <div className="card p-6 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <BadgeCheck className="h-8 w-8" />
          </div>
          <p className="text-lg font-black">
            Token #{state.dailyTokenCounter}
          </p>
          <p className="mt-1 text-sm text-ink-500">
            {lang === "hi" ? "Line mein daal diya · WhatsApp bhej diya" : "Added to line · WhatsApp sent"}
          </p>
        </div>
        <WhatsAppPreviewCard
          title={lang === "hi" ? "Queue link (demo)" : "Queue link (demo)"}
          message={
            lang === "hi"
              ? `Aap line mein ho! Token #${state.dailyTokenCounter}. Live queue → aapkasalon.app/q/${state.dailyTokenCounter}`
              : `You're in line! Token #${state.dailyTokenCounter}. Track → aapkasalon.app/q/${state.dailyTokenCounter}`
          }
        />
        <button onClick={reset} className="btn-primary w-full">
          {lang === "hi" ? "Ek aur walk-in" : "Add another walk-in"}
        </button>
      </div>
    );
  }

  const lv = matched ? lastVisitFor(matched.id) : null;

  return (
    <div className="space-y-4 pb-4">
      <header className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-white">
          <UserPlus className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-black leading-tight">{t("walkInEntry", lang)}</h1>
          <p className="text-[11px] text-ink-500">
            {lang === "hi" ? "10 second mein entry" : "Entry in 10 seconds"}
          </p>
        </div>
      </header>

      {/* Phone + lookup */}
      <div className="card p-4">
        <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink-700">
          <Search className="h-3.5 w-3.5" /> Mobile Number
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-ink-300 bg-ink-50 px-3">
          <span className="text-sm font-semibold text-ink-500">+91</span>
          <input
            inputMode="numeric"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value.replace(/[^\d ]/g, ""));
              setConfirmed(false);
            }}
            placeholder="98765 43210"
            className="w-full bg-transparent py-3 text-sm font-medium outline-none"
          />
        </div>

        {matched && (
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5">
            <Avatar name={matched.name} color={matched.avatar_color} size={30} />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 text-xs font-bold text-emerald-800">
                {t("phoneLookup", lang)} <BadgeCheck className="h-3.5 w-3.5" />
              </p>
              <p className="truncate text-[11px] text-emerald-700">
                {matched.name}
                {lv
                  ? ` · ${t("lastVisit", lang)}: ${fmtDate(lv.date)} · ${serviceNames(lv.service_ids, state.services, lang)}`
                  : ""}
              </p>
            </div>
          </div>
        )}

        {!matched && phone.replace(/\D/g, "").length >= 4 && (
          <div className="mt-2">
            <p className="mb-1 text-[11px] font-semibold text-ink-500">
              {t("newCustomer", lang)}
            </p>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === "hi" ? "Naam (optional)" : "Name (optional)"}
              className="w-full rounded-xl border border-ink-300 bg-ink-50 px-3 py-2.5 text-sm outline-none"
            />
          </div>
        )}
      </div>

      {/* Service pills */}
      <div>
        <p className="section-title mb-2">{t("selectServices", lang)}</p>
        <div className="flex flex-wrap gap-2">
          {state.services.slice(0, 5).map((s) => {
            const active = serviceIds.includes(s.id);
            return (
              <button
                key={s.id}
                onClick={() => toggleService(s.id)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold transition ${
                  active
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-ink-300 bg-white text-ink-700"
                }`}
              >
                <ServiceIcon name={s.icon} className="h-3.5 w-3.5" />
                {lang === "hi" ? s.name_hi : s.name}
                <span className={active ? "text-white/80" : "text-ink-500"}>{inr(s.price)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Smart auto-assign */}
      {fastest && (
        <div className="flex items-center gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white">
            <Zap className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-sky-800">{t("fastestFree", lang)}</p>
            <p className="text-sm font-semibold text-sky-900">
              {fastest.s.name} · {t("chair", lang)} {fastest.s.chair_number} ·{" "}
              {fastest.busy ? "~15 min" : "~10 min"}
            </p>
          </div>
          <Avatar name={fastest.s.name} color={fastest.s.avatar_color} size={34} />
        </div>
      )}

      <button onClick={addToQueue} disabled={serviceIds.length === 0} className="btn-primary w-full">
        <Clock className="h-4 w-4" /> {t("addToQueue", lang)}
      </button>
    </div>
  );
}