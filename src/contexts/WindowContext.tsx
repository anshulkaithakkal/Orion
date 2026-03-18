import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export type SnapZone = "left" | "right" | "top-left" | "top-right" | "bottom-left" | "bottom-right" | "maximize" | null;

export interface WindowState {
  id: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
  snapZone: SnapZone;
  // Store pre-snap position for restore
  preSnap?: { x: number; y: number; width: number; height: number };
}

interface WindowContextType {
  windows: WindowState[];
  openWindow: (id: string, title: string) => void;
  closeWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  updateWindowPosition: (id: string, x: number, y: number) => void;
  updateWindowSize: (id: string, width: number, height: number) => void;
  snapWindow: (id: string, zone: SnapZone) => void;
  unsnapWindow: (id: string) => void;
  tileWindows: (layout: TileLayout) => void;
}

export type TileLayout = "left-right" | "top-bottom" | "left-right-right" | "grid-4";

const DOCK_HEIGHT = 52;

const WindowContext = createContext<WindowContextType>({} as WindowContextType);

let nextZIndex = 10;

function getSnapRect(zone: SnapZone): { x: number; y: number; width: number; height: number } {
  const W = window.innerWidth;
  const H = window.innerHeight - DOCK_HEIGHT;
  const halfW = Math.floor(W / 2);
  const halfH = Math.floor(H / 2);

  switch (zone) {
    case "left": return { x: 0, y: 0, width: halfW, height: H };
    case "right": return { x: halfW, y: 0, width: W - halfW, height: H };
    case "top-left": return { x: 0, y: 0, width: halfW, height: halfH };
    case "top-right": return { x: halfW, y: 0, width: W - halfW, height: halfH };
    case "bottom-left": return { x: 0, y: halfH, width: halfW, height: H - halfH };
    case "bottom-right": return { x: halfW, y: halfH, width: W - halfW, height: H - halfH };
    case "maximize": return { x: 0, y: 0, width: W, height: H };
    default: return { x: 120, y: 60, width: 700, height: 450 };
  }
}

export const WindowProvider = ({ children }: { children: ReactNode }) => {
  const [windows, setWindows] = useState<WindowState[]>([]);

  const openWindow = useCallback((id: string, title: string) => {
    setWindows((prev) => {
      const existing = prev.find((w) => w.id === id);
      if (existing) {
        return prev.map((w) =>
          w.id === id ? { ...w, minimized: false, zIndex: ++nextZIndex } : w
        );
      }
      const offset = (prev.length % 5) * 30;
      // Larger defaults for content-heavy apps
      const bigApps = ["messages", "command-center", "admin"];
      const defaultW = bigApps.includes(id) ? 900 : 700;
      const defaultH = bigApps.includes(id) ? 520 : 450;
      return [
        ...prev,
        {
          id, title,
          x: 120 + offset, y: 60 + offset,
          width: defaultW, height: defaultH,
          zIndex: ++nextZIndex,
          minimized: false, maximized: false,
          snapZone: null,
        },
      ];
    });
  }, []);

  const closeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const minimizeWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, minimized: true } : w))
    );
  }, []);

  const maximizeWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        if (w.maximized || w.snapZone === "maximize") {
          // Restore
          const pre = w.preSnap || { x: 120, y: 60, width: 700, height: 450 };
          return { ...w, ...pre, maximized: false, snapZone: null, preSnap: undefined, zIndex: ++nextZIndex };
        }
        return {
          ...w,
          preSnap: { x: w.x, y: w.y, width: w.width, height: w.height },
          ...getSnapRect("maximize"),
          maximized: true, snapZone: "maximize", zIndex: ++nextZIndex,
        };
      })
    );
  }, []);

  const focusWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, zIndex: ++nextZIndex, minimized: false } : w
      )
    );
  }, []);

  const updateWindowPosition = useCallback((id: string, x: number, y: number) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, x, y } : w))
    );
  }, []);

  const updateWindowSize = useCallback((id: string, width: number, height: number) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, width, height } : w))
    );
  }, []);

  const snapWindow = useCallback((id: string, zone: SnapZone) => {
    if (!zone) return;
    setWindows((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        const preSnap = w.snapZone ? w.preSnap : { x: w.x, y: w.y, width: w.width, height: w.height };
        const rect = getSnapRect(zone);
        return {
          ...w, ...rect,
          snapZone: zone,
          maximized: zone === "maximize",
          preSnap,
          zIndex: ++nextZIndex,
        };
      })
    );
  }, []);

  const unsnapWindow = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => {
        if (w.id !== id || !w.snapZone) return w;
        const pre = w.preSnap || { x: 120, y: 60, width: 700, height: 450 };
        return { ...w, ...pre, snapZone: null, maximized: false, preSnap: undefined };
      })
    );
  }, []);

  const tileWindows = useCallback((layout: TileLayout) => {
    setWindows((prev) => {
      const visible = prev.filter((w) => !w.minimized);
      if (visible.length === 0) return prev;

      const W = window.innerWidth;
      const H = window.innerHeight - DOCK_HEIGHT;
      const assignments: Record<string, { x: number; y: number; width: number; height: number; snapZone: SnapZone }> = {};

      if (layout === "left-right") {
        visible.forEach((w, i) => {
          if (i === 0) assignments[w.id] = { x: 0, y: 0, width: Math.floor(W / 2), height: H, snapZone: "left" };
          else if (i === 1) assignments[w.id] = { x: Math.floor(W / 2), y: 0, width: W - Math.floor(W / 2), height: H, snapZone: "right" };
        });
      } else if (layout === "top-bottom") {
        visible.forEach((w, i) => {
          if (i === 0) assignments[w.id] = { x: 0, y: 0, width: W, height: Math.floor(H / 2), snapZone: null };
          else if (i === 1) assignments[w.id] = { x: 0, y: Math.floor(H / 2), width: W, height: H - Math.floor(H / 2), snapZone: null };
        });
      } else if (layout === "left-right-right") {
        const halfW = Math.floor(W / 2);
        const halfH = Math.floor(H / 2);
        visible.forEach((w, i) => {
          if (i === 0) assignments[w.id] = { x: 0, y: 0, width: halfW, height: H, snapZone: "left" };
          else if (i === 1) assignments[w.id] = { x: halfW, y: 0, width: W - halfW, height: halfH, snapZone: "top-right" };
          else if (i === 2) assignments[w.id] = { x: halfW, y: halfH, width: W - halfW, height: H - halfH, snapZone: "bottom-right" };
        });
      } else if (layout === "grid-4") {
        const halfW = Math.floor(W / 2);
        const halfH = Math.floor(H / 2);
        const zones: SnapZone[] = ["top-left", "top-right", "bottom-left", "bottom-right"];
        const rects = [
          { x: 0, y: 0, width: halfW, height: halfH },
          { x: halfW, y: 0, width: W - halfW, height: halfH },
          { x: 0, y: halfH, width: halfW, height: H - halfH },
          { x: halfW, y: halfH, width: W - halfW, height: H - halfH },
        ];
        visible.forEach((w, i) => {
          if (i < 4) assignments[w.id] = { ...rects[i], snapZone: zones[i] };
        });
      }

      return prev.map((w) => {
        const a = assignments[w.id];
        if (!a) return w;
        return {
          ...w,
          preSnap: w.snapZone ? w.preSnap : { x: w.x, y: w.y, width: w.width, height: w.height },
          ...a,
          maximized: false,
          zIndex: ++nextZIndex,
        };
      });
    });
  }, []);

  return (
    <WindowContext.Provider
      value={{
        windows, openWindow, closeWindow, minimizeWindow, maximizeWindow,
        focusWindow, updateWindowPosition, updateWindowSize,
        snapWindow, unsnapWindow, tileWindows,
      }}
    >
      {children}
    </WindowContext.Provider>
  );
};

export const useWindows = () => useContext(WindowContext);
