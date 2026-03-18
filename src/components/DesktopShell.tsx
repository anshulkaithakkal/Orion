import { useEffect, useRef } from "react";
import StarField from "@/components/StarField";
import DesktopIcon from "@/components/desktop/DesktopIcon";
import AppWindow from "@/components/desktop/AppWindow";
import Dock from "@/components/desktop/Dock";
import NotificationTray from "@/components/desktop/NotificationTray";
import FocusDashboard from "@/components/apps/FocusDashboard";
import AIInbox from "@/components/apps/AIInbox";
import CommandCenter from "@/components/apps/CommandCenter";
import DigestRouter from "@/components/apps/DigestRouter";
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
  digest: <DigestRouter />,
};

const DesktopShell = ({ userName, role, isDemo, onSignOut }: DesktopShellProps) => {
  const { setUser } = useUser();
  const { windows, openWindow } = useWindows();
  const { addNotification } = useNotifications();
  const hasAutoOpened = useRef(false);

  useEffect(() => {
    setUser({ name: userName, role });
  }, [userName, role, setUser]);

  // Welcome notification
  useEffect(() => {
    const timer = setTimeout(() => {
      const demoTag = isDemo ? " (Demo Mode)" : "";
      addNotification(`Welcome to Orion, ${userName}${demoTag}. Your workspace is ready.`);
    }, 1200);
    return () => clearTimeout(timer);
  }, [userName, isDemo, addNotification]);

  // Auto-open Focus Dashboard for IC roles, Command Center for leads/admin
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

  return (
    <div className="relative h-screen w-screen bg-background overflow-hidden animate-boot-in">
      <StarField parallax />

      {/* Desktop Icons */}
      <div className="relative z-10 p-6 grid grid-cols-2 gap-1 w-fit">
        {DESKTOP_APPS.map((app) => (
          <DesktopIcon
            key={app.id}
            icon={app.icon}
            label={app.title}
            onDoubleClick={() => openWindow(app.id, app.title)}
          />
        ))}
      </div>

      {/* Windows */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        <div className="relative w-full h-full pointer-events-auto">
          {windows.map((win) => (
            <AppWindow key={win.id} window={win}>
              {APP_CONTENT[win.id] || undefined}
            </AppWindow>
          ))}
        </div>
      </div>

      <NotificationTray />
      <Dock isDemo={isDemo} onSignOut={onSignOut} />
    </div>
  );
};

export default DesktopShell;
