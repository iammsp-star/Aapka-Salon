"use client";

import type { ReactNode } from "react";
import { initials } from "@/lib/utils";

export function Avatar({
  name,
  color = "#f43f5e",
  size = 40,
}: {
  name: string;
  color?: string;
  size?: number;
}) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-bold text-white"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${color}, ${shade(color)})`,
        fontSize: size * 0.36,
      }}
    >
      {initials(name)}
    </div>
  );
}

function shade(hex: string): string {
  // darken by ~18%
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, ((n >> 16) & 255) - 40);
  const g = Math.max(0, ((n >> 8) & 255) - 40);
  const b = Math.max(0, (n & 255) - 40);
  return `rgb(${r},${g},${b})`;
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string; dot: string }> = {
    in_progress: { label: "Chal raha", cls: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
    upcoming: { label: "Aane wala", cls: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
    completed: { label: "Ho gaya", cls: "bg-ink-100 text-ink-500", dot: "bg-ink-300" },
    cancelled: { label: "Cancel", cls: "bg-rose-50 text-rose-600", dot: "bg-rose-400" },
    busy: { label: "Busy", cls: "bg-rose-50 text-rose-600", dot: "bg-rose-500" },
    free: { label: "Free", cls: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  };
  const s = map[status] ?? map.upcoming;
  return (
    <span className={`chip ${s.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-2 mt-1 flex items-center justify-between">
      <h2 className="section-title">{title}</h2>
      {action}
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="card flex flex-col items-center gap-2 p-8 text-center">
      <div className="text-3xl">💈</div>
      <p className="text-sm text-ink-500">{text}</p>
    </div>
  );
}