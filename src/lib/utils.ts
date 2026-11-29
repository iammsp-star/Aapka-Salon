import type { Booking, Invoice, Service, User } from "./types";

export function inr(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export function serviceNames(ids: string[], services: Service[], lang: "en" | "hi"): string {
  return ids
    .map((id) => {
      const s = services.find((x) => x.id === id);
      if (!s) return "";
      return lang === "hi" ? s.name_hi : s.name;
    })
    .join(" + ");
}

export function bookingTotal(ids: string[], services: Service[]): number {
  return ids.reduce((sum, id) => sum + (services.find((s) => s.id === id)?.price ?? 0), 0);
}

export function bookingDuration(ids: string[], services: Service[]): number {
  return ids.reduce((sum, id) => sum + (services.find((s) => s.id === id)?.duration_mins ?? 0), 0);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function fmtDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function fmtTime(iso: string): string {
  const d = new Date(iso);
  let h = d.getHours();
  const m = d.getMinutes();
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${String(m).padStart(2, "0")} ${ap}`;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function stylistById(users: User[], id: string | null): User | undefined {
  if (!id) return undefined;
  return users.find((u) => u.id === id);
}

export function customerBookings(bookings: Booking[], customerId: string): Booking[] {
  return bookings
    .filter((b) => b.customer_id === customerId)
    .sort((a, b) => a.token_number - b.token_number);
}

export function todayInvoices(invoices: Invoice[]): Invoice[] {
  const key = new Date().toDateString();
  return invoices.filter((i) => new Date(i.paid_at).toDateString() === key);
}

export function downloadFile(filename: string, content: string, mime = "text/csv") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}