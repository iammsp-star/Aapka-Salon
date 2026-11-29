import type {
  AppState,
  Booking,
  CustomerNote,
  Invoice,
  Service,
  User,
  VisitRecord,
} from "./types";

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(base: Date, n: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
}

const today = new Date();

export const seedUsers: User[] = [
  // Customers
  { id: "c1", name: "Amit Sharma", phone: "+91 98110 23451", role: "customer", commission_rate: 0, chair_number: null, is_active: true, avatar_color: "#f43f5e" },
  { id: "c2", name: "Rahul S.", phone: "+91 98110 23452", role: "customer", commission_rate: 0, chair_number: null, is_active: true, avatar_color: "#0ea5e9" },
  { id: "c3", name: "Deepak K.", phone: "+91 98110 23453", role: "customer", commission_rate: 0, chair_number: null, is_active: true, avatar_color: "#8b5cf6" },
  { id: "c4", name: "Neha B.", phone: "+91 98110 23454", role: "customer", commission_rate: 0, chair_number: null, is_active: true, avatar_color: "#ec4899" },
  { id: "c5", name: "Sana N.", phone: "+91 98110 23455", role: "customer", commission_rate: 0, chair_number: null, is_active: true, avatar_color: "#10b981" },
  { id: "c6", name: "Vijay J.", phone: "+91 98110 23456", role: "customer", commission_rate: 0, chair_number: null, is_active: true, avatar_color: "#f59e0b" },
  { id: "c7", name: "Farhan A.", phone: "+91 98110 23457", role: "customer", commission_rate: 0, chair_number: null, is_active: true, avatar_color: "#14b8a6" },
  { id: "c8", name: "Imran Q.", phone: "+91 98110 23458", role: "customer", commission_rate: 0, chair_number: null, is_active: true, avatar_color: "#6366f1" },
  // Staff
  { id: "s1", name: "Raju", phone: "+91 98110 30001", role: "staff", commission_rate: 0.4, chair_number: 1, is_active: true, avatar_color: "#f43f5e" },
  { id: "s2", name: "Sameer", phone: "+91 98110 30002", role: "staff", commission_rate: 0.4, chair_number: 2, is_active: true, avatar_color: "#0ea5e9" },
  { id: "s3", name: "Imran", phone: "+91 98110 30003", role: "staff", commission_rate: 0.45, chair_number: 3, is_active: true, avatar_color: "#10b981" },
  { id: "s4", name: "Pooja", phone: "+91 98110 30004", role: "staff", commission_rate: 0.45, chair_number: 4, is_active: true, avatar_color: "#ec4899" },
  // Reception + Owner
  { id: "r1", name: "Kiran (Reception)", phone: "+91 98110 40001", role: "reception", commission_rate: 0, chair_number: null, is_active: true, avatar_color: "#64748b" },
  { id: "o1", name: "Salim Bhai (Malik)", phone: "+91 98110 50001", role: "owner", commission_rate: 0, chair_number: null, is_active: true, avatar_color: "#0f172a" },
];

export const seedServices: Service[] = [
  { id: "svc1", name: "Haircut", name_hi: "Haircut", price: 200, duration_mins: 30, reminder_cycle_days: 30, icon: "scissors" },
  { id: "svc2", name: "Beard", name_hi: "Beard", price: 100, duration_mins: 15, reminder_cycle_days: 21, icon: "beard" },
  { id: "svc3", name: "Hair Colour", name_hi: "Hair colour", price: 800, duration_mins: 60, reminder_cycle_days: 45, icon: "palette" },
  { id: "svc4", name: "Facial", name_hi: "Facial", price: 600, duration_mins: 45, reminder_cycle_days: 30, icon: "sparkles" },
  { id: "svc5", name: "Hair Spa", name_hi: "Hair spa", price: 500, duration_mins: 40, reminder_cycle_days: 30, icon: "droplet" },
  { id: "svc6", name: "Hair Wash", name_hi: "Hair wash", price: 80, duration_mins: 10, reminder_cycle_days: 15, icon: "droplet" },
];

function mkBooking(
  id: string,
  token: number,
  customerId: string,
  stylistId: string | null,
  serviceIds: string[],
  type: "online" | "walk_in",
  hour: number,
  minute: number,
  status: Booking["status"],
  dateOffset = 0,
): Booking {
  const d = addDays(today, dateOffset);
  d.setHours(hour, minute, 0, 0);
  return {
    id,
    token_number: token,
    customer_id: customerId,
    stylist_id: stylistId,
    service_ids: serviceIds,
    booking_type: type,
    scheduled_time: d.toISOString(),
    date: dateKey(d),
    status,
    created_at: d.toISOString(),
  };
}

export const seedBookings: Booking[] = [
  // In progress now (chairs busy)
  mkBooking("b1", 15, "c2", "s1", ["svc1"], "online", 16, 30, "in_progress"),
  mkBooking("b2", 16, "c3", "s2", ["svc2"], "walk_in", 16, 45, "in_progress"),
  mkBooking("b3", 17, "c1", "s1", ["svc1", "svc2"], "online", 17, 0, "upcoming"),
  mkBooking("b4", 18, "c6", "s3", ["svc5"], "walk_in", 17, 15, "upcoming"),
  mkBooking("b5", 19, "c4", "s4", ["svc4"], "online", 17, 30, "upcoming"),
  // Completed earlier today
  mkBooking("b6", 12, "c7", "s3", ["svc1"], "walk_in", 11, 0, "completed"),
  mkBooking("b7", 13, "c5", "s4", ["svc4", "svc6"], "online", 11, 30, "completed"),
  mkBooking("b8", 14, "c8", "s1", ["svc3"], "online", 12, 0, "completed"),
  // A few more upcoming to fill the board
  mkBooking("b9", 20, "c8", null, ["svc1"], "online", 18, 0, "upcoming"),
  mkBooking("b10", 21, "c5", "s2", ["svc2"], "online", 18, 30, "upcoming"),
];

export const seedNotes: CustomerNote[] = [
  { id: "n1", customer_id: "c1", stylist_id: "s1", note_text: "Fade cut, side 2 number. Beard: short box shape.", formula_code: "", visit_date: dateKey(addDays(today, -30)) },
  { id: "n2", customer_id: "c1", stylist_id: "s1", note_text: "Fade cut, side 2 number. Beard: short box shape.", formula_code: "", visit_date: dateKey(addDays(today, -60)) },
  { id: "n3", customer_id: "c1", stylist_id: "s1", note_text: "Classic taper, side 1.5.", formula_code: "", visit_date: dateKey(addDays(today, -90)) },
  { id: "n4", customer_id: "c7", stylist_id: "s3", note_text: "Hair colour touch-up.", formula_code: "Brown 4.0", visit_date: dateKey(addDays(today, -40)) },
  { id: "n5", customer_id: "c4", stylist_id: "s4", note_text: "Hydrating facial, sensitive skin.", formula_code: "", visit_date: dateKey(addDays(today, -20)) },
];

export const seedVisits: VisitRecord[] = [
  { id: "v1", customer_id: "c1", stylist_id: "s1", service_ids: ["svc1", "svc2"], date: dateKey(addDays(today, -30)), amount: 300, note_text: "Fade cut, side 2 number", formula_code: "" },
  { id: "v2", customer_id: "c1", stylist_id: "s1", service_ids: ["svc1"], date: dateKey(addDays(today, -60)), amount: 200, note_text: "Fade cut, side 2 number", formula_code: "" },
  { id: "v3", customer_id: "c1", stylist_id: "s1", service_ids: ["svc1", "svc3"], date: dateKey(addDays(today, -90)), amount: 1000, note_text: "Classic taper", formula_code: "Brown 4.0" },
  { id: "v4", customer_id: "c7", stylist_id: "s3", service_ids: ["svc3"], date: dateKey(addDays(today, -40)), amount: 800, formula_code: "Brown 4.0" },
];

export const seedInvoices: Invoice[] = [
  {
    id: "inv1", booking_id: "b6", customer_id: "c7", stylist_id: "s3",
    subtotal: 200, discount: 0, total_amount: 200, payment_method: "cash",
    whatsapp_sent: true, paid_at: addDays(today, 0).toISOString(),
    service_lines: [{ name: "Haircut", price: 200 }],
  },
  {
    id: "inv2", booking_id: "b7", customer_id: "c5", stylist_id: "s4",
    subtotal: 680, discount: 0, total_amount: 680, payment_method: "upi",
    whatsapp_sent: true, paid_at: addDays(today, 0).toISOString(),
    service_lines: [{ name: "Facial", price: 600 }, { name: "Hair Wash", price: 80 }],
  },
  {
    id: "inv3", booking_id: "b8", customer_id: "c8", stylist_id: "s1",
    subtotal: 800, discount: 0, total_amount: 800, payment_method: "upi",
    whatsapp_sent: true, paid_at: addDays(today, 0).toISOString(),
    service_lines: [{ name: "Hair Colour", price: 800 }],
  },
];

export function createInitialState(): AppState {
  return {
    lang: "hi",
    currentRole: "customer",
    loggedIn: false,
    currentUserId: "c1",
    users: seedUsers,
    services: seedServices,
    bookings: seedBookings,
    notes: seedNotes,
    invoices: seedInvoices,
    visits: seedVisits,
    dailyTokenCounter: 21,
    toast: null,
    whatsappLog: [],
  };
}