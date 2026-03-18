export interface AppConfig {
  id: string;
  emoji: string;
  title: string;
}

export const DESKTOP_APPS: AppConfig[] = [
  { id: "ai-inbox", emoji: "🤖", title: "AI Inbox" },
  { id: "tasks", emoji: "✅", title: "Tasks" },
  { id: "focus", emoji: "🎯", title: "Focus Mode" },
  { id: "team", emoji: "👥", title: "Team" },
  { id: "digest", emoji: "📰", title: "Digest" },
  { id: "settings", emoji: "⚙️", title: "Settings" },
];
