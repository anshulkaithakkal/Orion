import { useState, useEffect } from "react";
import { useUser } from "@/contexts/UserContext";
import { useWindows } from "@/contexts/WindowContext";
import { DESKTOP_APPS } from "@/config/apps";
import { Shield } from "lucide-react";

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
    <div className="absolute bottom-0 left-0 right-0 z-50 h-[52px] bg-[hsl(222_47%_8%/0.9)] backdrop-blur-xl border-t border-steel-border flex items-center justify-between px-5 transition-all duration-300">
      {/* Left: Orion Shield */}
      <div className="flex items-center gap-2 min-w-[180px]">
        <Shield className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
          Orion Shield
        </span>
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
        </span>
        <span className="text-[10px] text-primary/80 font-medium">Active</span>
      </div>

      {/* Center: App Icons */}
      <div className="flex items-center gap-0.5">
        {DESKTOP_APPS.map((app) => {
          const isOpen = openWindowIds.includes(app.id);
          const Icon = app.icon;
          return (
            <button
              key={app.id}
              onClick={() =>
                isOpen ? focusWindow(app.id) : openWindow(app.id, app.title)
              }
              className={`relative w-9 h-9 flex items-center justify-center rounded-lg transition-all duration-200 cursor-pointer ${
                isOpen
                  ? "bg-primary/10 shadow-[0_0_8px_hsl(var(--primary)/0.15)]"
                  : "hover:bg-muted/40"
              }`}
              title={app.title}
            >
              <Icon className={`w-4 h-4 transition-colors duration-200 ${isOpen ? "text-primary" : "text-muted-foreground hover:text-foreground"}`} />
              {isOpen && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary shadow-[0_0_4px_hsl(var(--primary)/0.8)]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Right: Clock + User */}
      <div className="flex items-center gap-4 min-w-[180px] justify-end">
        <span className="text-[11px] text-muted-foreground font-mono tabular-nums">{timeStr}</span>
        {user && (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-foreground/80 font-medium">{user.name}</span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium tracking-wider uppercase">
              {ROLE_LABELS[user.role] || user.role}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dock;
