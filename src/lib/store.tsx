"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import type {
  AppState,
  Booking,
  CustomerNote,
  Invoice,
  Lang,
  Role,
  User,
} from "./types";
import { createInitialState, dateKey } from "./seed";
import { bookingTotal } from "./utils";

type Action =
  | { type: "SET_LANG"; lang: Lang }
  | { type: "SET_ROLE"; role: Role }
  | { type: "LOGIN"; role: Role }
  | { type: "LOGOUT" }
  | { type: "SET_ACTING_USER"; userId: string }
  | { type: "ADD_CUSTOMER"; user: User }
  | { type: "ADD_BOOKING"; booking: Booking }
  | { type: "UPDATE_BOOKING_STATUS"; id: string; status: Booking["status"] }
  | { type: "ADD_INVOICE"; invoice: Invoice }
  | { type: "MARK_WHATSAPP"; bookingId?: string; invoiceId?: string }
  | { type: "ADD_NOTE"; note: CustomerNote }
  | { type: "UPDATE_NOTE"; id: string; note_text: string; formula_code: string }
  | { type: "PUSH_WHATSAPP"; to: string; message: string }
  | { type: "TOAST"; message: string }
  | { type: "CLEAR_TOAST"; id: number }
  | { type: "RESET" };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_LANG":
      return { ...state, lang: action.lang };
    case "SET_ROLE": {
      const map: Record<Role, string> = {
        customer: "c1",
        reception: "r1",
        staff: "s1",
        owner: "o1",
      };
      return { ...state, currentRole: action.role, currentUserId: map[action.role] };
    }
    case "LOGIN":
      return { ...state, loggedIn: true, currentRole: action.role };
    case "LOGOUT":
      return { ...state, loggedIn: false };
    case "SET_ACTING_USER":
      return { ...state, currentUserId: action.userId };
    case "ADD_CUSTOMER": {
      const exists = state.users.some((u) => u.id === action.user.id);
      return { ...state, users: exists ? state.users : [...state.users, action.user] };
    }
    case "ADD_BOOKING": {
      const exists = state.bookings.some((b) => b.id === action.booking.id);
      return {
        ...state,
        bookings: exists ? state.bookings : [...state.bookings, action.booking],
        dailyTokenCounter: Math.max(state.dailyTokenCounter, action.booking.token_number),
      };
    }
    case "UPDATE_BOOKING_STATUS":
      return {
        ...state,
        bookings: state.bookings.map((b) =>
          b.id === action.id ? { ...b, status: action.status } : b,
        ),
      };
    case "ADD_INVOICE": {
      const exists = state.invoices.some((i) => i.id === action.invoice.id);
      return {
        ...state,
        invoices: exists ? state.invoices : [...state.invoices, action.invoice],
      };
    }
    case "MARK_WHATSAPP":
      return {
        ...state,
        bookings: state.bookings.map((b) =>
          action.bookingId && b.id === action.bookingId
            ? { ...b, people_ahead_alerted: true }
            : b,
        ),
        invoices: state.invoices.map((i) =>
          action.invoiceId && i.id === action.invoiceId
            ? { ...i, whatsapp_sent: true }
            : i,
        ),
      };
    case "ADD_NOTE":
      return { ...state, notes: [action.note, ...state.notes] };
    case "UPDATE_NOTE":
      return {
        ...state,
        notes: state.notes.map((n) =>
          n.id === action.id
            ? { ...n, note_text: action.note_text, formula_code: action.formula_code }
            : n,
        ),
      };
    case "PUSH_WHATSAPP":
      return {
        ...state,
        whatsappLog: [
          {
            id: Date.now(),
            to: action.to,
            message: action.message,
            at: new Date().toISOString(),
          },
          ...state.whatsappLog,
        ],
      };
    case "TOAST":
      return { ...state, toast: { id: Date.now(), message: action.message } };
    case "CLEAR_TOAST":
      return state.toast && state.toast.id === action.id ? { ...state, toast: null } : state;
    case "RESET":
      return createInitialState();
    default:
      return state;
  }
}

interface StoreValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  // helpers
  toast: (message: string) => void;
  nextToken: () => number;
  servicesTotal: (ids: string[]) => number;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!state.toast) return;
    if (toastTimer.current) clearTimeout(toastTimer.current);
    const id = state.toast.id;
    toastTimer.current = setTimeout(() => dispatch({ type: "CLEAR_TOAST", id }), 3200);
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, [state.toast]);

  const value = useMemo<StoreValue>(
    () => ({
      state,
      dispatch,
      toast: (message: string) => dispatch({ type: "TOAST", message }),
      nextToken: () => state.dailyTokenCounter + 1,
      servicesTotal: (ids: string[]) => bookingTotal(ids, state.services),
    }),
    [state],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export { dateKey };