import { useNotifications } from "@/contexts/NotificationContext";
import { X } from "lucide-react";

const PRIORITY_STYLES: Record<string, string> = {
  p0: "border-l-2 border-l-destructive",
  p1: "border-l-2 border-l-warning",
  p2: "border-l-2 border-l-secondary",
  info: "border-l-2 border-l-muted-foreground/30",
};

const NotificationTray = () => {
  const { notifications, dismissNotification } = useNotifications();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-3 right-3 z-[100] flex flex-col gap-2 max-w-xs">
      {notifications.map((notif) => (
        <div
          key={notif.id}
          className={`flex items-start gap-3 px-4 py-3 bg-surface/95 backdrop-blur-md border border-steel-border rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.4)] transition-all duration-300 animate-slide-in-right ${PRIORITY_STYLES[notif.priority]} ${notif.priority === "p0" ? "p0-pulse-border" : ""}`}
        >
          <p className="text-xs text-foreground/80 leading-relaxed flex-1">{notif.message}</p>
          <button
            onClick={() => dismissNotification(notif.id)}
            className="text-muted-foreground hover:text-foreground shrink-0 cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default NotificationTray;
