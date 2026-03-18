import { createContext, useContext, useState, useCallback, useRef, ReactNode } from "react";

export type NotificationPriority = "p0" | "p1" | "p2" | "info";

export interface Notification {
  id: string;
  icon: string;
  message: string;
  priority: NotificationPriority;
  timestamp: number;
}

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (icon: string, message: string, priority?: NotificationPriority) => void;
  dismissNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType>({} as NotificationContextType);

let notifId = 0;

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const timersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const dismissNotification = useCallback((id: string) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const addNotification = useCallback(
    (icon: string, message: string, priority: NotificationPriority = "info") => {
      const id = `notif-${++notifId}`;
      const notification: Notification = {
        id,
        icon,
        message,
        priority,
        timestamp: Date.now(),
      };
      setNotifications((prev) => [...prev, notification]);

      // P0 stays until dismissed; others auto-dismiss after 5s
      if (priority !== "p0") {
        timersRef.current[id] = setTimeout(() => {
          dismissNotification(id);
        }, 5000);
      }
    },
    [dismissNotification]
  );

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, dismissNotification }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
