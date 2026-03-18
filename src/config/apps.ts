import { LucideIcon } from "lucide-react";
import { Bot, Crosshair, Users, Newspaper, LayoutDashboard, ShieldCheck, Sparkles, Settings, MessageCircle, CalendarDays } from "lucide-react";

export interface AppConfig {
  id: string;
  icon: LucideIcon;
  title: string;
  roles?: string[]; // If set, only these roles see the app
}

export const DESKTOP_APPS: AppConfig[] = [
  { id: "focus", icon: Crosshair, title: "Focus Mode" },
  { id: "ai-inbox", icon: Bot, title: "AI Inbox" },
  { id: "orion", icon: Sparkles, title: "Orion Assistant" },
  { id: "command-center", icon: LayoutDashboard, title: "Command Center", roles: ["lead", "admin"] },
  { id: "messages", icon: MessageCircle, title: "Orion Messages" },
  { id: "calendar", icon: CalendarDays, title: "Orion Calendar" },
  { id: "digest", icon: Newspaper, title: "Digest" },
  { id: "admin", icon: ShieldCheck, title: "Admin Panel", roles: ["admin"] },
  { id: "settings", icon: Settings, title: "Settings" },
];
