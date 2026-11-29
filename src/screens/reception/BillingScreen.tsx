"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { bookingTotal, inr, serviceNames } from "@/lib/utils";
import { Avatar, EmptyState } from "@/components/ui";
import { UpiQr } from "@/components/UpiQr";
import { WhatsAppPreviewCard } from "@/components/WhatsApp";
import { Banknote, Receipt, Send, Smartphone, Tag } from "lucide-react";
import type { Invoice, PaymentMethod } from "@/lib/types";

export function BillingScreen() {
  const { state, dispatch, toast } = useStore();
  const lang = state.lang;

  // Completed, not-yet-billed bookings
  const pending = useMemo(
    () =>
      state.bookings
        .filter((b) => b.status === "completed")
        .filter((b) => !state.invoices.some((i) => i.booking_id === b.id))
        .sort((a, b) => a.token_number - b.token_number),
    [state.bookings, state.invoices],
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const activeId = selectedId ?? pending[0]?.id ?? null;
  const booking = pending.find((b) => b.id === activeId) ?? null;

  const [discount, setDiscount] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>("upi");

  if (!booking) {
    return (
      <div className="space-y-4 pb-4">
        <Header />
        <EmptyState text={lang === "hi" ? "Bill karne ko koi pending nahi" : "No pending bills"} />
      </div>
    );
  }

  const cust = state.users.find((u) => u.id === booking.customer_id);
  const stylist = state.users.find((u) => u.id === booking.stylist_id);
  const subtotal = bookingTotal(booking.service_ids, state.services);
  const total = Math.max(0, subtotal - discount);

  const serviceLines = booking.service_ids.map((id) => {
    const s = state.services.find((x) => x.id === id)!;
    return { name: lang === "hi" ? s.name_hi : s.name, price: s.price };
  });

  const finalize = () => {
    const invoice: Invoice = {
      id: "inv_" + Date.now(),
      booking_id: booking.id,
      customer_id: booking.customer_id,
      stylist_id: booking.stylist_id ?? "s1",
      subtotal,
      discount,
      total_amount: total,
      payment_method: method,
      whatsapp_sent: true,
      paid_at: new Date().toISOString(),
      service_lines: serviceLines,
    };
    dispatch({ type: "ADD_INVOICE", invoice });
    dispatch({ type: "MARK_WHATSAPP", invoiceId: invoice.id });

    const msg =
      lang === "hi"
        ? `Receipt: ${cust?.name}, ${serviceNames(booking.service_ids, state.services, "hi")}. Total ${inr(total)} paid via ${method.toUpperCase()}. Dhanyavaad! 🌟`
        : `Receipt: ${cust?.name}, ${serviceNames(booking.service_ids, state.services, "en")}. Total ${inr(total)} via ${method.toUpperCase()}. Thank you!`;
    dispatch({ type: "PUSH_WHATSAPP", to: cust?.phone ?? "+91 customer", message: msg });

    toast(t("billSaved", lang));
    setDiscount(0);
    setSelectedId(null);
  };

  return (
    <div className="space-y-4 pb-4">
      <Header />

      {/* booking switcher if multiple */}
      {pending.length > 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {pending.map((b) => {
            const c = state.users.find((u) => u.id === b.customer_id);
            const active = b.id === activeId;
            return (
              <button
                key={b.id}
                onClick={() => {
                  setSelectedId(b.id);
                  setDiscount(0);
                }}
                className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                  active ? "border-brand-600 bg-brand-50 text-brand-700" : "border-ink-300 bg-white text-ink-700"
                }`}
              >
                #{b.token_number} {c?.name?.split(" ")[0]}
              </button>
            );
          })}
        </div>
      )}

      {/* Header */}
      <div className="card flex items-center gap-3 p-4">
        <Avatar name={cust?.name ?? "?"} color={cust?.avatar_color} size={44} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{cust?.name}</p>
          <p className="truncate text-[11px] text-ink-500">
            {stylist?.name} · {t("chair", lang)} {stylist?.chair_number}
          </p>
        </div>
        <span className="chip bg-emerald-50 text-emerald-700">{t("kaamHua", lang)}</span>
      </div>

      {/* Itemized bill */}
      <div className="card p-4">
        <div className="mb-2 flex items-center gap-1.5">
          <Receipt className="h-4 w-4 text-ink-500" />
          <p className="section-title">{lang === "hi" ? "Bill" : "Bill"}</p>
        </div>
        <div className="space-y-2">
          {serviceLines.map((l, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <span className="text-ink-700">{l.name}</span>
              <span className="font-semibold">{inr(l.price)}</span>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2 border-t border-dashed border-ink-300 pt-3">
          <Tag className="h-4 w-4 text-ink-500" />
          <span className="flex-1 text-xs font-semibold text-ink-700">{t("discount", lang)}</span>
          <div className="flex items-center gap-1 rounded-lg border border-ink-300 bg-ink-50 px-2">
            <span className="text-xs text-ink-500">₹</span>
            <input
              type="number"
              min={0}
              max={subtotal}
              value={discount}
              onChange={(e) => setDiscount(Math.min(subtotal, Math.max(0, Number(e.target.value))))}
              className="w-16 bg-transparent py-1.5 text-right text-sm font-semibold outline-none"
            />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-ink-100 pt-3">
          <span className="text-sm font-bold text-ink-900">{t("total", lang)}</span>
          <span className="text-2xl font-black">{inr(total)}</span>
        </div>
      </div>

      {/* Payment mode */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setMethod("cash")}
          className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-bold transition ${
            method === "cash" ? "border-brand-600 bg-brand-50 text-brand-700" : "border-ink-300 bg-white text-ink-700"
          }`}
        >
          <Banknote className="h-4 w-4" /> {t("cash", lang)}
        </button>
        <button
          onClick={() => setMethod("upi")}
          className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-bold transition ${
            method === "upi" ? "border-brand-600 bg-brand-50 text-brand-700" : "border-ink-300 bg-white text-ink-700"
          }`}
        >
          <Smartphone className="h-4 w-4" /> {t("upi", lang)}
        </button>
      </div>

      {method === "upi" && (
        <div className="card flex flex-col items-center p-4">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-bold text-ink-700">
            <Smartphone className="h-3.5 w-3.5" /> {t("scanToPay", lang)} · {inr(total)}
          </p>
          <UpiQr amount={total} />
        </div>
      )}

      <button onClick={finalize} className="btn-primary w-full">
        <Send className="h-4 w-4" /> {t("billReceipt", lang)}
      </button>

      <WhatsAppPreviewCard
        title={lang === "hi" ? "Receipt preview (demo)" : "Receipt preview (demo)"}
        message={
          lang === "hi"
            ? `Receipt: ${cust?.name}, ${serviceNames(booking.service_ids, state.services, "hi")}. Total ${inr(total)} via ${method.toUpperCase()}. Dhanyavaad! 🌟`
            : `Receipt: ${cust?.name}. Total ${inr(total)} via ${method.toUpperCase()}. Thank you!`
        }
      />
    </div>
  );
}

function Header() {
  const { state } = useStore();
  const lang = state.lang;
  return (
    <header className="flex items-center gap-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
        <Receipt className="h-5 w-5" />
      </div>
      <div>
        <h1 className="text-lg font-black leading-tight">{t("billing", lang)}</h1>
        <p className="text-[11px] text-ink-500">
          {lang === "hi" ? "One-tap bill + UPI" : "One-tap bill + UPI"}
        </p>
      </div>
    </header>
  );
}