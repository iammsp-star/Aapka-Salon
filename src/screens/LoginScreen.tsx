"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import type { Role } from "@/lib/types";
import { Avatar } from "@/components/ui";
import { Scissors, ShieldCheck, ArrowRight, Smartphone } from "lucide-react";

const ROLE_OPTIONS: { role: Role; desc: { en: string; hi: string } }[] = [
  { role: "customer", desc: { en: "Slot book & live queue", hi: "Slot book & live queue" } },
  { role: "reception", desc: { en: "Walk-in, billing, schedule", hi: "Walk-in, billing, schedule" } },
  { role: "staff", desc: { en: "Aaj ke customers & kamai", hi: "Aaj ke customers & kamai" } },
  { role: "owner", desc: { en: "Revenue & commission", hi: "Revenue & commission" } },
];

export function LoginScreen() {
  const { state, dispatch } = useStore();
  const [role, setRole] = useState<Role>("customer");
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [otp, setOtp] = useState("");

  const validPhone = phone.replace(/\D/g, "").length >= 10;

  const submitPhone = () => {
    if (!validPhone) return;
    setStep("otp");
  };

  const verify = () => {
    if (otp !== "1234") {
      dispatch({ type: "TOAST", message: state.lang === "hi" ? "Galat OTP, 1234 daalo" : "Wrong OTP, use 1234" });
      return;
    }
    dispatch({ type: "LOGIN", role });
    dispatch({ type: "SET_ROLE", role });
    dispatch({
      type: "TOAST",
      message: state.lang === "hi" ? "Login successful!" : "Logged in!",
    });
  };

  return (
    <div className="flex min-h-screen flex-col px-6 pb-10 pt-14">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-600 text-white shadow-float">
          <Scissors className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-black tracking-tight">{t("appName", state.lang)}</h1>
        <p className="mt-1 text-sm text-ink-500">{t("tagline", state.lang)} ✂️</p>
      </div>

      {step === "phone" ? (
        <div className="card animate-slide-up p-5">
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink-700">
            <Smartphone className="h-3.5 w-3.5" /> Mobile Number
          </label>
          <div className="flex items-center gap-2 rounded-xl border border-ink-300 bg-ink-50 px-3">
            <span className="text-sm font-semibold text-ink-500">+91</span>
            <input
              autoFocus
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, ""))}
              placeholder={t("phonePlaceholder", state.lang)}
              className="w-full bg-transparent py-3 text-sm font-medium outline-none"
            />
          </div>

          <p className="mb-2 mt-5 text-xs font-bold text-ink-700">{t("chooseRole", state.lang)}</p>
          <div className="grid grid-cols-2 gap-2">
            {ROLE_OPTIONS.map(({ role: r, desc }) => {
              const active = role === r;
              return (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={`rounded-xl border p-3 text-left transition ${
                    active
                      ? "border-brand-600 bg-brand-50"
                      : "border-ink-300 bg-white hover:bg-ink-50"
                  }`}
                >
                  <span className="text-sm font-bold">{t(r, state.lang)}</span>
                  <span className="mt-0.5 block text-[10px] leading-tight text-ink-500">
                    {desc[state.lang]}
                  </span>
                </button>
              );
            })}
          </div>

          <button onClick={submitPhone} disabled={!validPhone} className="btn-primary mt-5 w-full">
            {t("sendOtp", state.lang)} <ArrowRight className="h-4 w-4" />
          </button>
          <p className="mt-3 text-center text-[10px] text-ink-500">{t("demoHint", state.lang)}</p>
        </div>
      ) : (
        <div className="card animate-slide-up p-5">
          <div className="mb-4 flex items-center gap-2">
            <Avatar name={t(role, state.lang)} size={36} />
            <div>
              <p className="text-sm font-bold">{t(role, state.lang)}</p>
              <p className="text-xs text-ink-500">+91 {phone}</p>
            </div>
          </div>
          <label className="mb-1.5 block text-xs font-bold text-ink-700">
            {t("enterOtp", state.lang)}
          </label>
          <input
            autoFocus
            inputMode="numeric"
            maxLength={4}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="• • • •"
            className="w-full rounded-xl border border-ink-300 bg-ink-50 py-3 text-center text-2xl font-black tracking-[0.6em] outline-none"
          />
          <button onClick={verify} disabled={otp.length !== 4} className="btn-primary mt-5 w-full">
            <ShieldCheck className="h-4 w-4" /> {t("verify", state.lang)}
          </button>
          <button
            onClick={() => {
              setStep("phone");
              setOtp("");
            }}
            className="btn-ghost mt-2 w-full"
          >
            {t("back", state.lang)}
          </button>
        </div>
      )}
    </div>
  );
}