"use client";

import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { fmtDate, inr, serviceNames } from "@/lib/utils";
import { Avatar, SectionHeader } from "@/components/ui";
import { LogOut, Phone, Wallet } from "lucide-react";

export function ProfileScreen({ staffEarnings = false }: { staffEarnings?: boolean }) {
  const { state, dispatch } = useStore();
  const lang = state.lang;
  const user = state.users.find((u) => u.id === state.currentUserId) ?? state.users[0];

  const myBookings = state.bookings
    .filter((b) => b.customer_id === user.id)
    .sort((a, b) => b.token_number - a.token_number)
    .slice(0, 5);

  const myInvoices = state.invoices.filter((i) =>
    staffEarnings ? i.stylist_id === user.id : i.customer_id === user.id,
  );
  const totalSpend = myInvoices.reduce((s, i) => s + i.total_amount, 0);

  return (
    <div className="space-y-4 pb-4">
      <header>
        <h1 className="text-lg font-black">{t("navProfile", lang)}</h1>
      </header>

      <div className="card p-5 text-center">
        <div className="mx-auto mb-2 w-fit">
          <Avatar name={user.name} color={user.avatar_color} size={72} />
        </div>
        <p className="text-lg font-black">{user.name}</p>
        <p className="mt-0.5 flex items-center justify-center gap-1 text-xs text-ink-500">
          <Phone className="h-3 w-3" /> {user.phone}
        </p>
        <span className="chip mt-2 bg-brand-50 text-brand-700">{t(user.role, lang)}</span>
      </div>

      {staffEarnings ? (
        <div className="card p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold text-ink-700">
            <Wallet className="h-4 w-4" /> {t("kamai", lang)}
          </p>
          <p className="mt-1 text-3xl font-black">{inr(totalSpend)}</p>
          <p className="text-[11px] text-ink-500">
            {Math.round(user.commission_rate * 100)}% commission · {t("chair", lang)} {user.chair_number}
          </p>
        </div>
      ) : (
        <div className="card p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold text-ink-700">
            <Wallet className="h-4 w-4" /> {lang === "hi" ? "Total kharch" : "Total spent"}
          </p>
          <p className="mt-1 text-3xl font-black">{inr(totalSpend)}</p>
        </div>
      )}

      <section>
        <SectionHeader title={lang === "hi" ? "Recent" : "Recent"} />
        <div className="space-y-2">
          {myBookings.length === 0 && (
            <div className="card p-4 text-center text-xs text-ink-500">
              {lang === "hi" ? "Koi booking nahi" : "No bookings"}
            </div>
          )}
          {myBookings.map((b) => (
            <div key={b.id} className="card flex items-center gap-3 p-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-100 text-xs font-black text-ink-700">
                #{b.token_number}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  {serviceNames(b.service_ids, state.services, lang)}
                </p>
                <p className="text-[11px] text-ink-500">{fmtDate(b.scheduled_time)}</p>
              </div>
              <span className="text-sm font-bold">{inr(0)}</span>
            </div>
          ))}
        </div>
      </section>

      <button
        onClick={() => dispatch({ type: "LOGOUT" })}
        className="btn-ghost w-full text-rose-600"
      >
        <LogOut className="h-4 w-4" /> {lang === "hi" ? "Logout" : "Log out"}
      </button>
    </div>
  );
}