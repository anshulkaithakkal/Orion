import { LucideIcon } from "lucide-react";

export interface AppConfig {
  id: string;
  icon: LucideIcon;
  title: string;
}

// Icons imported where used — keeps this config serializable-friendly
// We store icon references directly
import { Bot, CheckSquare, Crosshair, Users, Newspaper, Settings, LayoutDashboard } from "lucide-react";

export const DESKTOP_APPS: AppConfig[] = [
  { id: "ai-inbox", icon: Bot, title: "AI Inbox" },
  { id: "tasks", icon: CheckSquare, title: "Tasks" },
  { id: "focus", icon: Crosshair, title: "Focus Mode" },
  { id: "command-center", icon: LayoutDashboard, title: "Command Center" },
  { id: "team", icon: Users, title: "Team" },
  { id: "digest", icon: Newspaper, title: "Digest" },
  { id: "settings", icon: Settings, title: "Settings" },
];
