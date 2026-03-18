import { useState, useEffect } from "react";
import { useUser } from "@/contexts/UserContext";
import { useWindows } from "@/contexts/WindowContext";
import { DESKTOP_APPS } from "@/config/apps";

const ROLE_LABELS: Record<string, string> = {
  engineer: "Engineer",
  analyst: "Analyst",
  designer: "Designer",
  lead: "Team Lead",
};

const Dock = () => {
  const { user } = useUser();
  const { windows, openWindow, focusWindow } = useWindows();
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = clock.toLocaleTimeString("en-US", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const openWindowIds = windows.map((w) => w.id);

  return (
    <div className="absolute bottom-0 left-0 right-0 z-50 h-14 bg-surface/80 backdrop-blur-xl border-t border-steel-border flex items-center justify-between px-4">
      {/* Left: Orion Shield */}
      <div className="flex items-center gap-2 min-w-[180px]">
        <span className="text-sm">⬡</span>
        <span className="text-[10px] font-display font-semibold tracking-wider text-foreground uppercase">
          Orion Shield:
        </span>
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
        </span>
        <span className="text-[10px] text-primary font-medium">Active</span>
      </div>

      {/* Center: App Icons */}
      <div className="flex items-center gap-1">
        {DESKTOP_APPS.map((app) => {
          const isOpen = openWindowIds.includes(app.id);
          return (
            <button
              key={app.id}
              onClick={() =>
                isOpen ? focusWindow(app.id) : openWindow(app.id, app.title, app.emoji)
              }
              className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-muted/50 transition-all duration-150 cursor-pointer text-base"
              title={app.title}
            >
              {app.emoji}
              {isOpen && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>

      {/* Right: Clock + User */}
      <div className="flex items-center gap-3 min-w-[180px] justify-end">
        <span className="text-xs text-muted-foreground font-mono tabular-nums">{timeStr}</span>
        {user && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-foreground font-medium">{user.name}</span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-primary/20 text-primary font-display font-semibold tracking-wider uppercase">
              {ROLE_LABELS[user.role] || user.role}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dock;
