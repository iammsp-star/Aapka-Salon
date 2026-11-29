"use client";

import { useStore } from "@/lib/store";
import { CheckCircle2 } from "lucide-react";

export function Toast() {
  const { state } = useStore();
  if (!state.toast) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-6">
      <div
        key={state.toast.id}
        className="flex animate-slide-up items-center gap-2 rounded-2xl bg-ink-900 px-4 py-3 text-sm font-medium text-white shadow-float"
      >
        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
        {state.toast.message}
      </div>
    </div>
  );
}