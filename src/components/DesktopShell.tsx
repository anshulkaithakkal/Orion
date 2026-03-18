import { useEffect } from "react";
import StarField from "@/components/StarField";
import DesktopIcon from "@/components/desktop/DesktopIcon";
import AppWindow from "@/components/desktop/AppWindow";
import Dock from "@/components/desktop/Dock";
import NotificationTray from "@/components/desktop/NotificationTray";
import { useUser } from "@/contexts/UserContext";
import { useWindows } from "@/contexts/WindowContext";
import { useNotifications } from "@/contexts/NotificationContext";
import { DESKTOP_APPS } from "@/config/apps";

interface DesktopShellProps {
  userName: string;
  role: string;
}

const DesktopShell = ({ userName, role }: DesktopShellProps) => {
  const { setUser } = useUser();
  const { windows, openWindow } = useWindows();
  const { addNotification } = useNotifications();

  // Set user in context on mount
  useEffect(() => {
    setUser({ name: userName, role });
  }, [userName, role, setUser]);

  // Welcome notification
  useEffect(() => {
    const timer = setTimeout(() => {
      addNotification("👋", `Welcome to Orion, ${userName}. Your workspace is ready.`);
    }, 1200);
    return () => clearTimeout(timer);
  }, [userName, addNotification]);

  return (
    <div className="relative h-screen w-screen bg-background overflow-hidden animate-boot-in">
      <StarField />

      {/* Desktop Icons */}
      <div className="relative z-10 p-6 grid grid-cols-2 gap-1 w-fit">
        {DESKTOP_APPS.map((app) => (
          <DesktopIcon
            key={app.id}
            emoji={app.emoji}
            label={app.title}
            onDoubleClick={() => openWindow(app.id, app.title, app.emoji)}
          />
        ))}
      </div>

      {/* Windows */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        <div className="relative w-full h-full pointer-events-auto">
          {windows.map((win) => (
            <AppWindow key={win.id} window={win} />
          ))}
        </div>
      </div>

      {/* Notification Tray */}
      <NotificationTray />

      {/* Dock */}
      <Dock />
    </div>
  );
};

export default DesktopShell;
