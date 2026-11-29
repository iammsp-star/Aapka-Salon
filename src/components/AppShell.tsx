"use client";

import { useState, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import type { Role } from "@/lib/types";
import { RoleSwitcher } from "./RoleSwitcher";
import { Toast } from "./Toast";
import { BottomNav, type NavItem } from "./BottomNav";
import { LoginScreen } from "@/screens/LoginScreen";
import { BookingScreen } from "@/screens/customer/BookingScreen";
import { QueueScreen } from "@/screens/customer/QueueScreen";
import { ReminderScreen } from "@/screens/customer/ReminderScreen";
import { TodayScreen } from "@/screens/reception/TodayScreen";
import { WalkinScreen } from "@/screens/reception/WalkinScreen";
import { BillingScreen } from "@/screens/reception/BillingScreen";
import { StaffTodayScreen } from "@/screens/staff/StaffTodayScreen";
import { CustomerHistoryScreen } from "@/screens/staff/CustomerHistoryScreen";
import { RevenueScreen } from "@/screens/owner/RevenueScreen";
import { CommissionScreen } from "@/screens/owner/CommissionScreen";
import { ProfileScreen } from "@/screens/ProfileScreen";
import { SettingsScreen } from "@/screens/owner/SettingsScreen";
import { MoreScreen } from "@/screens/reception/MoreScreen";
import {
  Home,
  CalendarPlus,
  Users,
  User,
  ClipboardList,
  UserPlus,
  Receipt,
  MoreHorizontal,
  History,
  Wallet,
  BarChart3,
  Settings,
} from "lucide-react";

const NAV: Record<Role, NavItem[]> = {
  customer: [
    { key: "home", labelKey: "navHome", icon: Home },
    { key: "booking", labelKey: "navBooking", icon: CalendarPlus },
    { key: "queue", labelKey: "navQueue", icon: Users },
    { key: "profile", labelKey: "navProfile", icon: User },
  ],
  reception: [
    { key: "today", labelKey: "today", icon: ClipboardList },
    { key: "walkin", labelKey: "walkIn", icon: UserPlus },
    { key: "billing", labelKey: "billing", icon: Receipt },
    { key: "more", labelKey: "more", icon: MoreHorizontal },
  ],
  staff: [
    { key: "today", labelKey: "today", icon: ClipboardList },
    { key: "history", labelKey: "history", icon: History },
    { key: "kamai", labelKey: "kamai", icon: Wallet },
    { key: "profile", labelKey: "navProfile", icon: User },
  ],
  owner: [
    { key: "kamai", labelKey: "kamai", icon: BarChart3 },
    { key: "staff", labelKey: "staff", icon: Users },
    { key: "customers", labelKey: "customers", icon: User },
    { key: "settings", labelKey: "settings", icon: Settings },
  ],
};

const HOME: Record<Role, string> = {
  customer: "home",
  reception: "today",
  staff: "today",
  owner: "kamai",
};

function renderScreen(role: Role, screen: string): ReactNode {
  if (role === "customer") {
    switch (screen) {
      case "home":
        return <ReminderScreen />;
      case "booking":
        return <BookingScreen />;
      case "queue":
        return <QueueScreen />;
      case "profile":
        return <ProfileScreen />;
    }
  }
  if (role === "reception") {
    switch (screen) {
      case "today":
        return <TodayScreen />;
      case "walkin":
        return <WalkinScreen />;
      case "billing":
        return <BillingScreen />;
      case "more":
        return <MoreScreen />;
    }
  }
  if (role === "staff") {
    switch (screen) {
      case "today":
        return <StaffTodayScreen />;
      case "history":
        return <CustomerHistoryScreen />;
      case "kamai":
        return <ProfileScreen staffEarnings />;
      case "profile":
        return <ProfileScreen />;
    }
  }
  if (role === "owner") {
    switch (screen) {
      case "kamai":
        return <RevenueScreen />;
      case "staff":
        return <CommissionScreen />;
      case "customers":
        return <CustomerHistoryScreen owner />;
      case "settings":
        return <SettingsScreen />;
    }
  }
  return null;
}

export function AppShell({ children }: { children: ReactNode }) {
  const { state } = useStore();
  const [screenByRole, setScreenByRole] = useState<Record<string, string>>({});

  // when role changes, restore that role's last screen (or home)
  const activeScreen = screenByRole[state.currentRole] ?? HOME[state.currentRole];

  const onNav = (key: string) => {
    setScreenByRole((prev) => ({ ...prev, [state.currentRole]: key }));
  };

  if (!state.loggedIn) {
    return (
      <div className="mx-auto min-h-screen w-full max-w-md bg-ink-50">
        <LoginScreen />
        <Toast />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-ink-50">
      <RoleSwitcher />
      <main key={state.currentRole + activeScreen} className="flex-1 animate-slide-up px-4 pb-28 pt-3">
        {children}
        {renderScreen(state.currentRole, activeScreen)}
      </main>
      <BottomNav
        items={NAV[state.currentRole]}
        active={activeScreen}
        onSelect={onNav}
        lang={state.lang}
      />
      <Toast />
    </div>
  );
}