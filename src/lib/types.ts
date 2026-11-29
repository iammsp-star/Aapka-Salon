export type Role = "customer" | "reception" | "staff" | "owner";

export type Lang = "en" | "hi";

export type BookingStatus = "upcoming" | "in_progress" | "completed" | "cancelled";

export type BookingType = "online" | "walk_in";

export type PaymentMethod = "cash" | "upi";

export interface User {
  id: string;
  name: string;
  phone: string;
  role: Role;
  commission_rate: number;
  chair_number: number | null;
  is_active: boolean;
  avatar_color: string;
}

export interface Service {
  id: string;
  name: string;
  name_hi: string;
  price: number;
  duration_mins: number;
  reminder_cycle_days: number;
  icon: string;
}

export interface Booking {
  id: string;
  token_number: number;
  customer_id: string;
  stylist_id: string | null;
  service_ids: string[];
  booking_type: BookingType;
  scheduled_time: string; // ISO
  date: string; // YYYY-MM-DD
  status: BookingStatus;
  created_at: string;
  people_ahead_alerted?: boolean;
}

export interface CustomerNote {
  id: string;
  customer_id: string;
  stylist_id: string;
  note_text: string;
  formula_code: string;
  photo_url?: string;
  visit_date: string;
}

export interface Invoice {
  id: string;
  booking_id: string;
  customer_id: string;
  stylist_id: string;
  subtotal: number;
  discount: number;
  total_amount: number;
  payment_method: PaymentMethod;
  whatsapp_sent: boolean;
  paid_at: string;
  service_lines: { name: string; price: number }[];
}

export interface VisitRecord {
  id: string;
  customer_id: string;
  stylist_id: string;
  service_ids: string[];
  date: string;
  amount: number;
  formula_code?: string;
  note_text?: string;
  photo_url?: string;
}

export interface AppState {
  lang: Lang;
  currentRole: Role;
  loggedIn: boolean;
  currentUserId: string; // the "acting" user for the role
  users: User[];
  services: Service[];
  bookings: Booking[];
  notes: CustomerNote[];
  invoices: Invoice[];
  visits: VisitRecord[];
  dailyTokenCounter: number;
  toast: { id: number; message: string } | null;
  whatsappLog: { id: number; to: string; message: string; at: string }[];
}