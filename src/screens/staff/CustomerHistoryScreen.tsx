"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { fmtDate, inr, serviceNames } from "@/lib/utils";
import { Avatar, SectionHeader } from "@/components/ui";
import { Camera, History, Pencil, Save, Scissors, User } from "lucide-react";

export function CustomerHistoryScreen({ owner = false }: { owner?: boolean }) {
  const { state, dispatch, toast } = useStore();
  const lang = state.lang;

  const customers = state.users.filter((u) => u.role === "customer");
  const staff = state.users.filter((u) => u.role === "staff");

  const [custId, setCustId] = useState(customers[0]?.id ?? "");
  const cust = customers.find((c) => c.id === custId) ?? customers[0];

  const visits = useMemo(
    () =>
      state.visits
        .filter((v) => v.customer_id === cust?.id)
        .sort((a, b) => (a.date < b.date ? 1 : -1)),
    [state.visits, cust?.id],
  );

  const notes = useMemo(
    () =>
      state.notes
        .filter((n) => n.customer_id === cust?.id)
        .sort((a, b) => (a.visit_date < b.visit_date ? 1 : -1)),
    [state.notes, cust?.id],
  );

  const pinnedNote = notes[0] ?? null;

  // favorite stylist = most frequent in visits
  const favStylist = useMemo(() => {
    const counts: Record<string, number> = {};
    visits.forEach((v) => (counts[v.stylist_id] = (counts[v.stylist_id] ?? 0) + 1));
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return top ? staff.find((s) => s.id === top[0]) : undefined;
  }, [visits, staff]);

  // avg cycle
  const avgCycle = useMemo(() => {
    if (visits.length < 2) return 30;
    const gaps: number[] = [];
    for (let i = 0; i < visits.length - 1; i++) {
      const a = new Date(visits[i].date).getTime();
      const b = new Date(visits[i + 1].date).getTime();
      gaps.push(Math.abs(a - b) / 86400000);
    }
    return Math.round(gaps.reduce((s, g) => s + g, 0) / gaps.length);
  }, [visits]);

  const [editing, setEditing] = useState(false);
  const [noteText, setNoteText] = useState(pinnedNote?.note_text ?? "");
  const [formula, setFormula] = useState(pinnedNote?.formula_code ?? "");

  const startEdit = () => {
    setNoteText(pinnedNote?.note_text ?? "");
    setFormula(pinnedNote?.formula_code ?? "");
    setEditing(true);
  };

  const saveNote = () => {
    if (!cust) return;
    if (pinnedNote) {
      dispatch({ type: "UPDATE_NOTE", id: pinnedNote.id, note_text: noteText, formula_code: formula });
    } else {
      dispatch({
        type: "ADD_NOTE",
        note: {
          id: "n_" + Date.now(),
          customer_id: cust.id,
          stylist_id: favStylist?.id ?? staff[0]?.id ?? "s1",
          note_text: noteText,
          formula_code: formula,
          visit_date: new Date().toISOString().slice(0, 10),
        },
      });
    }
    setEditing(false);
    toast(lang === "hi" ? "Style note save ho gaya" : "Style note saved");
  };

  if (!cust) return null;

  return (
    <div className="space-y-4 pb-4">
      <header className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
          <History className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-black leading-tight">
            {t("customerHistory", lang)}
          </h1>
          <p className="text-[11px] text-ink-500">
            {owner ? (lang === "hi" ? "Customers" : "Customers") : ""}
          </p>
        </div>
      </header>

      {/* Customer picker (demo) */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {customers.map((c) => {
          const active = c.id === cust.id;
          return (
            <button
              key={c.id}
              onClick={() => {
                setCustId(c.id);
                setEditing(false);
              }}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border py-1 pl-1 pr-3 text-xs font-bold transition ${
                active ? "border-brand-600 bg-brand-50 text-brand-700" : "border-ink-300 bg-white text-ink-700"
              }`}
            >
              <Avatar name={c.name} color={c.avatar_color} size={24} />
              {c.name.split(" ")[0]}
            </button>
          );
        })}
      </div>

      {/* Profile header */}
      <div className="card p-4">
        <div className="flex items-center gap-3">
          <Avatar name={cust.name} color={cust.avatar_color} size={52} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-black">{cust.name}</p>
            <p className="text-[11px] text-ink-500">
              {visits.length} {t("visits", lang)} · har ~{avgCycle} {t("min", lang) === "min" ? "din" : "days"}
              {favStylist ? ` · ${t("fav", lang)}: ${favStylist.name}` : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Pinned style note */}
      <section>
        <SectionHeader
          title={t("styleNote", lang)}
          action={
            !editing ? (
              <button onClick={startEdit} className="flex items-center gap-1 text-[11px] font-bold text-brand-600">
                <Pencil className="h-3 w-3" /> {t("edit", lang)}
              </button>
            ) : null
          }
        />
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4">
          {editing ? (
            <div className="space-y-2">
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                rows={3}
                placeholder={lang === "hi" ? "Fade cut, side 2 number..." : "Fade cut, side 2 number..."}
                className="w-full rounded-xl border border-amber-300 bg-white p-2.5 text-sm outline-none"
              />
              <input
                value={formula}
                onChange={(e) => setFormula(e.target.value)}
                placeholder={lang === "hi" ? "Formula code (e.g. Brown 4.0)" : "Formula code (e.g. Brown 4.0)"}
                className="w-full rounded-xl border border-amber-300 bg-white p-2.5 text-sm outline-none"
              />
              <div className="flex gap-2">
                <button onClick={saveNote} className="btn-primary flex-1">
                  <Save className="h-4 w-4" /> {t("save", lang)}
                </button>
                <button onClick={() => setEditing(false)} className="btn-ghost">
                  {t("cancel", lang)}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-amber-700">
                📌 {t("savedStyle", lang)}
              </p>
              <p className="mt-1 text-sm text-ink-900">
                {pinnedNote?.note_text ?? (lang === "hi" ? "Koi note nahi" : "No note yet")}
              </p>
              {pinnedNote?.formula_code && (
                <p className="mt-1 text-xs text-ink-500">
                  {lang === "hi" ? "Formula" : "Formula"}:{" "}
                  <span className="font-semibold">{pinnedNote.formula_code}</span>
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Visit timeline */}
      <section>
        <SectionHeader title={t("visitTimeline", lang)} />
        <div className="relative space-y-3 pl-4">
          <div className="absolute bottom-2 left-[7px] top-2 w-px bg-ink-300" />
          {visits.length === 0 && (
            <div className="card p-4 text-center text-xs text-ink-500">
              {lang === "hi" ? "Koi visit nahi" : "No visits"}
            </div>
          )}
          {visits.map((v) => {
            const st = staff.find((s) => s.id === v.stylist_id);
            return (
              <div key={v.id} className="relative">
                <div className="absolute -left-4 top-3 h-3 w-3 rounded-full border-2 border-white bg-brand-600" />
                <div className="card p-3">
                  <div className="flex items-center justify-between">
                    <span className="chip bg-ink-100 text-ink-700">{fmtDate(v.date)}</span>
                    <span className="text-sm font-black">{inr(v.amount)}</span>
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold">
                    <Scissors className="h-3.5 w-3.5 text-brand-600" />
                    {serviceNames(v.service_ids, state.services, lang)}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-500">
                    <User className="h-3 w-3" /> {st?.name}
                    {v.formula_code ? ` · ${v.formula_code}` : ""}
                  </p>
                  {v.note_text && (
                    <p className="mt-1.5 rounded-lg bg-amber-50 px-2 py-1 text-[11px] text-ink-700">
                      📝 {v.note_text}
                    </p>
                  )}
                  <button
                    onClick={() => toast(lang === "hi" ? "Photo upload (demo)" : "Photo upload (demo)")}
                    className="mt-2 flex items-center gap-1 rounded-lg bg-ink-100 px-2 py-1 text-[10px] font-bold text-ink-700"
                  >
                    <Camera className="h-3 w-3" /> {t("addPhoto", lang)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}