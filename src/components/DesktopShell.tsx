import { useEffect, useRef, useCallback } from "react";
import StarField from "@/components/StarField";
import DesktopIcon from "@/components/desktop/DesktopIcon";
import AppWindow from "@/components/desktop/AppWindow";
import Dock from "@/components/desktop/Dock";
import NotificationTray from "@/components/desktop/NotificationTray";
import ErrorBoundary from "@/components/ErrorBoundary";
import FocusDashboard from "@/components/apps/FocusDashboard";
import AIInbox from "@/components/apps/AIInbox";
import CommandCenter from "@/components/apps/CommandCenter";
import DigestRouter from "@/components/apps/DigestRouter";
import AdminPanel from "@/components/apps/AdminPanel";
import OrionAssistant from "@/components/apps/OrionAssistant";
import SettingsPanel from "@/components/apps/SettingsPanel";
import OrionMessages from "@/components/apps/OrionMessages";
import OrionCalendar from "@/components/apps/OrionCalendar";
import { useUser } from "@/contexts/UserContext";
import { useWindows } from "@/contexts/WindowContext";
import { useNotifications } from "@/contexts/NotificationContext";
import { DESKTOP_APPS } from "@/config/apps";

interface DesktopShellProps {
  userName: string;
  role: string;
  isDemo?: boolean;
  onSignOut?: () => void;
}

const IC_ROLES = ["engineer", "analyst", "designer"];
const LEAD_ROLES = ["lead", "admin"];

const APP_CONTENT: Record<string, React.ReactNode> = {
  focus: <FocusDashboard />,
  "ai-inbox": <AIInbox />,
  "command-center": <CommandCenter />,
  messages: <OrionMessages />,
  calendar: <OrionCalendar />,
  digest: <DigestRouter />,
  admin: <AdminPanel />,
  orion: <OrionAssistant />,
  settings: <SettingsPanel />,
};

const DesktopShell = ({ userName, role, isDemo, onSignOut }: DesktopShellProps) => {
  const { setUser } = useUser();
  const { windows, openWindow } = useWindows();
  const { addNotification } = useNotifications();
  const hasAutoOpened = useRef(false);

  useEffect(() => {
    setUser({ name: userName, role, isDemo });
  }, [userName, role, isDemo, setUser]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const demoTag = isDemo ? " (Demo Mode)" : "";
      addNotification(`Welcome to Orion, ${userName}${demoTag}. Your workspace is ready.`);
    }, 1200);
    return () => clearTimeout(timer);
  }, [userName, isDemo, addNotification]);

  useEffect(() => {
    if (!hasAutoOpened.current) {
      hasAutoOpened.current = true;
      const timer = setTimeout(() => {
        if (IC_ROLES.includes(role)) {
          openWindow("focus", "Focus Mode");
        } else if (LEAD_ROLES.includes(role)) {
          openWindow("command-center", "Command Center");
        }
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [role, openWindow]);

  // Keyboard shortcut: Cmd/Ctrl+K opens Orion Assistant
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        openWindow("orion", "Orion Assistant");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openWindow]);

  // Filter desktop apps by role
  const visibleApps = DESKTOP_APPS.filter(
    (app) => !app.roles || app.roles.includes(role)
  );

  return (
    <div className="relative h-screen w-screen bg-background overflow-hidden animate-boot-in">
      <StarField parallax />

      <div className="relative z-10 p-6 grid grid-cols-2 gap-1 w-fit">
        {visibleApps.map((app) => (
          <DesktopIcon key={app.id} icon={app.icon} label={app.title} onClick={() => openWindow(app.id, app.title)} />
        ))}
      </div>

      <div className="absolute inset-0 z-20 pointer-events-none">
        {windows.map((win) => {
          const NO_PADDING_APPS = ["orion", "messages", "calendar"];
          return (
            <AppWindow key={win.id} window={win} noPadding={NO_PADDING_APPS.includes(win.id)}>
              <ErrorBoundary fallbackLabel={`${win.title} encountered an error`}>
                {APP_CONTENT[win.id] || undefined}
              </ErrorBoundary>
            </AppWindow>
          );
        })}
      </div>

      {/* Cmd+K hint */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
        <div className="text-[9px] text-muted-foreground/30 font-mono">
          ⌘K — Orion Assistant
        </div>
      </div>

      <NotificationTray />
      <Dock isDemo={isDemo} onSignOut={onSignOut} />
    </div>
  );
};

export default DesktopShell;
