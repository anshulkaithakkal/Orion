import { Rnd } from "react-rnd";
import { useWindows, WindowState } from "@/contexts/WindowContext";

interface AppWindowProps {
  window: WindowState;
  children?: React.ReactNode;
}

const DOCK_HEIGHT = 56;
const TOPBAR_HEIGHT = 0;

const AppWindow = ({ window: win, children }: AppWindowProps) => {
  const { closeWindow, minimizeWindow, maximizeWindow, focusWindow, updateWindowPosition, updateWindowSize } =
    useWindows();

  if (win.minimized) return null;

  const isMax = win.maximized;

  return (
    <Rnd
      position={isMax ? { x: 0, y: TOPBAR_HEIGHT } : { x: win.x, y: win.y }}
      size={
        isMax
          ? { width: window.innerWidth, height: window.innerHeight - DOCK_HEIGHT - TOPBAR_HEIGHT }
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
      className="animate-scale-in"
      bounds="parent"
    >
      <div className="flex flex-col h-full bg-surface border border-steel-border rounded-lg overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        {/* Title Bar */}
        <div className="window-drag-handle flex items-center justify-between px-3 py-2 bg-[hsl(215_30%_14%)] border-b border-steel-border cursor-grab active:cursor-grabbing select-none shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-sm">{win.emoji}</span>
            <span className="text-xs font-display font-semibold tracking-wider text-foreground uppercase">
              {win.title}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                minimizeWindow(win.id);
              }}
              className="w-3 h-3 rounded-full bg-muted hover:bg-warning transition-colors"
              title="Minimize"
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                maximizeWindow(win.id);
              }}
              className="w-3 h-3 rounded-full bg-muted hover:bg-success transition-colors"
              title="Maximize"
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeWindow(win.id);
              }}
              className="w-3 h-3 rounded-full bg-muted hover:bg-destructive transition-colors"
              title="Close"
            />
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-4">
          {children || (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground text-sm">
                {win.emoji} {win.title} — coming soon
              </p>
            </div>
          )}
        </div>
      </div>
    </Rnd>
  );
};

export default AppWindow;
