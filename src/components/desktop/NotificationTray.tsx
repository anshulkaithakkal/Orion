import { useNotifications } from "@/contexts/NotificationContext";

const PRIORITY_STYLES: Record<string, string> = {
  p0: "border-l-4 border-l-destructive",
  p1: "border-l-4 border-l-warning",
  p2: "border-l-4 border-l-secondary",
  info: "border-l-4 border-l-muted",
};

const NotificationTray = () => {
  const { notifications, dismissNotification } = useNotifications();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-3 right-3 z-[100] flex flex-col gap-2 max-w-xs">
      {notifications.map((notif) => (
        <div
          key={notif.id}
          className={`flex items-start gap-3 px-4 py-3 bg-surface border border-steel-border rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.4)] animate-slide-in-right ${PRIORITY_STYLES[notif.priority]}`}
        >
          <span className="text-base shrink-0">{notif.icon}</span>
          <p className="text-xs text-foreground leading-relaxed flex-1">{notif.message}</p>
          <button
            onClick={() => dismissNotification(notif.id)}
            className="text-muted-foreground hover:text-foreground text-xs shrink-0 cursor-pointer"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};

export default NotificationTray;
