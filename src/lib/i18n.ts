import type { Lang } from "./types";

type Dict = Record<string, { en: string; hi: string }>;

export const dict: Dict = {
  appName: { en: "Aapka Salon", hi: "Aapka Salon" },
  tagline: { en: "Bas 2 log aur", hi: "Bas 2 log aur" },

  // Roles
  customer: { en: "Customer", hi: "Customer" },
  reception: { en: "Reception", hi: "Reception" },
  staff: { en: "Staff", hi: "Staff" },
  owner: { en: "Malik", hi: "Malik" },
  roleSwitcher: { en: "Demo role", hi: "Demo role" },

  // Common
  book: { en: "Slot book karo", hi: "Slot book karo" },
  total: { en: "Total", hi: "Total" },
  cancel: { en: "Cancel", hi: "Cancel" },
  confirm: { en: "Confirm", hi: "Confirm" },
  back: { en: "Back", hi: "Back" },
  min: { en: "min", hi: "min" },
  free: { en: "Free", hi: "Free" },
  busy: { en: "Busy", hi: "Busy" },
  today: { en: "Aaj", hi: "Aaj" },
  any: { en: "Koi bhi", hi: "Koi bhi" },
  anyStylist: { en: "Any", hi: "Koi bhi" },
  login: { en: "Login", hi: "Login" },
  sendOtp: { en: "OTP bhejo", hi: "OTP bhejo" },
  verify: { en: "Verify & aage badho", hi: "Verify & aage badho" },
  phonePlaceholder: { en: "+91 98765 43210", hi: "+91 98765 43210" },
  enterOtp: { en: "4-digit OTP daalo", hi: "4-digit OTP daalo" },
  demoHint: { en: "Demo OTP: 1234", hi: "Demo OTP: 1234" },
  chooseRole: { en: "Aap kaun ho?", hi: "Aap kaun ho?" },

  // Customer nav
  navHome: { en: "Home", hi: "Home" },
  navBooking: { en: "Booking", hi: "Booking" },
  navQueue: { en: "Queue", hi: "Queue" },
  navProfile: { en: "Profile", hi: "Profile" },

  // Booking
  selectServices: { en: "Service chuno", hi: "Service chuno" },
  selectStylist: { en: "Stylist chuno", hi: "Stylist chuno" },
  selectDate: { en: "Din chuno", hi: "Din chuno" },
  selectTime: { en: "Time chuno", hi: "Time chuno" },
  slotBooked: { en: "Slot book ho gaya!", hi: "Slot book ho gaya!" },
  advancePay: { en: "Advance pay karo (optional)", hi: "Advance pay karo (optional)" },
  payNow: { en: "₹ advance abhi do", hi: "₹ advance abhi do" },
  summary: { en: "Summary", hi: "Summary" },
  noSlot: { en: "Is din koi slot nahi", hi: "Is din koi slot nahi" },

  // Queue
  liveQueue: { en: "Live queue", hi: "Live queue" },
  peopleAhead: { en: "Aapse", hi: "Aapse" },
  peopleAheadTail: { en: "log pehle", hi: "log pehle" },
  yourToken: { en: "Aapka token", hi: "Aapka token" },
  estWait: { en: "Lagbhag wait", hi: "Lagbhag wait" },
  liveChairs: { en: "Abhi chal raha", hi: "Abhi chal raha" },
  inLine: { en: "Line mein", hi: "Line mein" },
  coming: { en: "Aane wala", hi: "Aane wala" },
  done: { en: "Ho gaya", hi: "Ho gaya" },
  you: { en: "Aap", hi: "Aap" },
  youHighlight: { en: "Aapka number", hi: "Aapka number" },
  whatsappToggle: { en: "1 log bachega tab WhatsApp karenge", hi: "1 log bachega tab WhatsApp karenge" },
  alertOn: { en: "Alert ON", hi: "Alert ON" },
  chair: { en: "Chair", hi: "Chair" },

  // Reminder
  reminder: { en: "Reminder", hi: "Reminder" },
  lastTime: { en: "Pichli baar", hi: "Pichli baar" },
  savedStyle: { en: "Saved style note", hi: "Saved style note" },
  quickSlots: { en: "Jaldi slot", hi: "Jaldi slot" },
  oneTapBook: { en: "Ek tap mein book karo", hi: "Ek tap mein book karo" },
  daysAgo: { en: "din ho gaye", hi: "din ho gaye" },
  freeIs: { en: "free hai", hi: "free hai" },

  // Reception
  todaysBookings: { en: "Aaj ki bookings", hi: "Aaj ki bookings" },
  todaysCustomers: { en: "Aaj ke customer", hi: "Aaj ke customer" },
  booking: { en: "Booking", hi: "Booking" },
  walkIn: { en: "Walk-in", hi: "Walk-in" },
  stylistStatus: { en: "Stylist status", hi: "Stylist status" },
  walkInEntry: { en: "Walk-in entry", hi: "Walk-in entry" },
  phoneLookup: { en: "Purana customer", hi: "Purana customer" },
  newCustomer: { en: "Naya customer", hi: "Naya customer" },
  lastVisit: { en: "Last visit", hi: "Last visit" },
  addToQueue: { en: "Line mein daalo", hi: "Line mein daalo" },
  fastestFree: { en: "Sabse jaldi free", hi: "Sabse jaldi free" },
  billing: { en: "Billing", hi: "Billing" },
  billReceipt: { en: "Bill + receipt bhejo", hi: "Bill + receipt bhejo" },
  discount: { en: "Discount", hi: "Discount" },
  cash: { en: "Cash", hi: "Cash" },
  upi: { en: "UPI", hi: "UPI" },
  paid: { en: "Paid", hi: "Paid" },
  scanToPay: { en: "Scan karke pay karo", hi: "Scan karke pay karo" },
  kaamHua: { en: "Kaam ho gaya", hi: "Kaam ho gaya" },
  billSaved: { en: "Bill save ho gaya, receipt WhatsApp pe gaya", hi: "Bill save ho gaya, receipt WhatsApp pe gaya" },

  // Staff
  myQueue: { en: "Aaj ke customers", hi: "Aaj ke customers" },
  abhi: { en: "ABHI", hi: "ABHI" },
  next: { en: "Next", hi: "Next" },
  completeService: { en: "Service complete karo", hi: "Service complete karo" },
  pichliBaar: { en: "Pichli baar", hi: "Pichli baar" },
  kaamKa: { en: "ka kaam", hi: "ka kaam" },
  history: { en: "History", hi: "History" },
  kamai: { en: "Kamai", hi: "Kamai" },
  customerHistory: { en: "Customer history", hi: "Customer history" },
  visits: { en: "visits", hi: "visits" },
  fav: { en: "Fav", hi: "Fav" },
  styleNote: { en: "Style note", hi: "Style note" },
  edit: { en: "Edit", hi: "Edit" },
  save: { en: "Save", hi: "Save" },
  visitTimeline: { en: "Visit timeline", hi: "Visit timeline" },
  addPhoto: { en: "Photo lagao", hi: "Photo lagao" },
  customers: { en: "customers", hi: "customers" },

  // Owner
  todaysEarning: { en: "Aaj ki kamai", hi: "Aaj ki kamai" },
  footfall: { en: "Footfall", hi: "Footfall" },
  weeklyChart: { en: "Is hafte ki kamai", hi: "Is hafte ki kamai" },
  peakDay: { en: "Is hafte Sunday sabse zyada", hi: "Is hafte Sunday sabse zyada" },
  serviceRevenue: { en: "Service-wise kamai", hi: "Service-wise kamai" },
  export: { en: "Export CSV", hi: "CSV export" },
  staffCommission: { en: "Staff ka commission", hi: "Staff ka commission" },
  timeframe: { en: "Timeframe", hi: "Timeframe" },
  thisWeek: { en: "Is hafte", hi: "Is hafte" },
  month: { en: "Mahina", hi: "Mahina" },
  totalCommission: { en: "Total commission", hi: "Total commission" },
  sendWhatsApp: { en: "Staff ko WhatsApp pe bhejo", hi: "Staff ko WhatsApp pe bhejo" },
  grossRevenue: { en: "Gross", hi: "Gross" },
  netPayout: { en: "Net payout", hi: "Net payout" },
  settings: { en: "Settings", hi: "Settings" },
  more: { en: "More", hi: "More" },
};

export function t(key: string, lang: Lang): string {
  const entry = dict[key];
  if (!entry) return key;
  return entry[lang];
}