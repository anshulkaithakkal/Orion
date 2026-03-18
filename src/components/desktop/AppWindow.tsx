import { Rnd } from "react-rnd";
import { useWindows, WindowState } from "@/contexts/WindowContext";
import { Minus, Square, X } from "lucide-react";

interface AppWindowProps {
  window: WindowState;
  children?: React.ReactNode;
  noPadding?: boolean;
}

const DOCK_HEIGHT = 52;

const AppWindow = ({ window: win, children, noPadding }: AppWindowProps) => {
  const { closeWindow, minimizeWindow, maximizeWindow, focusWindow, updateWindowPosition, updateWindowSize } =
    useWindows();

  if (win.minimized) return null;

  const isMax = win.maximized;

  return (
    <Rnd
      position={isMax ? { x: 0, y: 0 } : { x: win.x, y: win.y }}
      size={
        isMax
          ? { width: window.innerWidth, height: window.innerHeight - DOCK_HEIGHT }
          : { width: win.width, height: win.height }
      }
      minWidth={400}
      minHeight={280}
      disableDragging={isMax}
      enableResizing={!isMax}
      dragHandleClassName="window-drag-handle"
      style={{ zIndex: win.zIndex }}
      onDragStart={() => focusWindow(win.id)}
      onDragStop={(_e, d) => updateWindowPosition(win.id, d.x, d.y)}
      onResizeStop={(_e, _dir, ref, _delta, position) => {
        updateWindowSize(win.id, ref.offsetWidth, ref.offsetHeight);
        updateWindowPosition(win.id, position.x, position.y);
      }}
      onMouseDown={() => focusWindow(win.id)}
      className="animate-window-open pointer-events-auto"
      bounds="parent"
    >
      <div className="flex flex-col h-full bg-surface border border-steel-border rounded-lg overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
        {/* Title Bar */}
        <div className="window-drag-handle flex items-center justify-between px-4 py-2.5 bg-[hsl(215_30%_12%)] border-b border-steel-border cursor-grab active:cursor-grabbing select-none shrink-0">
          <span className="text-xs font-medium tracking-wide text-muted-foreground">
            {win.title}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); minimizeWindow(win.id); }}
              className="w-3.5 h-3.5 flex items-center justify-center rounded-sm text-muted-foreground/50 hover:text-warning hover:bg-warning/10 transition-colors"
              title="Minimize"
            >
              <Minus className="w-3 h-3" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); maximizeWindow(win.id); }}
              className="w-3.5 h-3.5 flex items-center justify-center rounded-sm text-muted-foreground/50 hover:text-success hover:bg-success/10 transition-colors"
              title="Maximize"
            >
              <Square className="w-2.5 h-2.5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); closeWindow(win.id); }}
              className="w-3.5 h-3.5 flex items-center justify-center rounded-sm text-muted-foreground/50 hover:text-destructive hover:bg-destructive/10 transition-colors"
              title="Close"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className={`flex-1 overflow-auto ${noPadding ? "" : "p-4"}`} style={{ minHeight: 0 }}>
          {children || (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground/60 text-sm">
                {win.title}
              </p>
            </div>
          )}
        </div>
      </div>
    </Rnd>
  );
};

export default AppWindow;
