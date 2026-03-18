import { useState, useCallback, useRef } from "react";
import { Rnd } from "react-rnd";
import { useWindows, WindowState, SnapZone, TileLayout } from "@/contexts/WindowContext";
import { Minus, Square, X, Columns2, Grid2x2, PanelLeft, Rows2 } from "lucide-react";

interface AppWindowProps {
  window: WindowState;
  children?: React.ReactNode;
  noPadding?: boolean;
}

const DOCK_HEIGHT = 52;
const SNAP_EDGE_PX = 8;
const SNAP_CORNER_PX = 60;

function detectSnapZone(x: number, y: number): SnapZone {
  const W = window.innerWidth;
  const H = window.innerHeight - DOCK_HEIGHT;
  const nearLeft = x <= SNAP_EDGE_PX;
  const nearRight = x >= W - SNAP_EDGE_PX;
  const nearTop = y <= SNAP_EDGE_PX;
  const nearBottom = y >= H - SNAP_EDGE_PX;

  // Corners
  if (nearLeft && nearTop) return "top-left";
  if (nearRight && nearTop) return "top-right";
  if (nearLeft && nearBottom) return "bottom-left";
  if (nearRight && nearBottom) return "bottom-right";
  // Edges
  if (nearLeft) return "left";
  if (nearRight) return "right";
  if (nearTop) return "maximize";
  return null;
}

function getSnapPreviewStyle(zone: SnapZone): React.CSSProperties | null {
  if (!zone) return null;
  const W = window.innerWidth;
  const H = window.innerHeight - DOCK_HEIGHT;
  const halfW = Math.floor(W / 2);
  const halfH = Math.floor(H / 2);
  const gap = 6;

  const base: React.CSSProperties = {
    position: "fixed", borderRadius: 12, zIndex: 9999,
    background: "hsl(213 77% 59% / 0.08)",
    border: "2px solid hsl(213 77% 59% / 0.3)",
    backdropFilter: "blur(2px)",
    transition: "all 200ms cubic-bezier(0.22, 1, 0.36, 1)",
  };

  switch (zone) {
    case "left": return { ...base, left: gap, top: gap, width: halfW - gap * 2, height: H - gap * 2 };
    case "right": return { ...base, left: halfW + gap, top: gap, width: W - halfW - gap * 2, height: H - gap * 2 };
    case "top-left": return { ...base, left: gap, top: gap, width: halfW - gap * 2, height: halfH - gap * 2 };
    case "top-right": return { ...base, left: halfW + gap, top: gap, width: W - halfW - gap * 2, height: halfH - gap * 2 };
    case "bottom-left": return { ...base, left: gap, top: halfH + gap, width: halfW - gap * 2, height: H - halfH - gap * 2 };
    case "bottom-right": return { ...base, left: halfW + gap, top: halfH + gap, width: W - halfW - gap * 2, height: H - halfH - gap * 2 };
    case "maximize": return { ...base, left: gap, top: gap, width: W - gap * 2, height: H - gap * 2 };
    default: return null;
  }
}

/* ── Tile Layout Picker ── */
const TILE_LAYOUTS: { id: TileLayout; label: string; icon: React.ReactNode; desc: string }[] = [
  { id: "left-right", label: "Split", icon: <Columns2 className="w-4 h-4" />, desc: "Side by side" },
  { id: "top-bottom", label: "Stack", icon: <Rows2 className="w-4 h-4" />, desc: "Top & bottom" },
  { id: "left-right-right", label: "Focus", icon: <PanelLeft className="w-4 h-4" />, desc: "1 large + 2 small" },
  { id: "grid-4", label: "Grid", icon: <Grid2x2 className="w-4 h-4" />, desc: "4 quadrants" },
];

const TileMenu = ({ onSelect, onClose }: { onSelect: (layout: TileLayout) => void; onClose: () => void }) => (
  <div
    className="absolute top-8 right-0 z-[9999] w-[180px] p-1.5 rounded-lg bg-[hsl(222_47%_11%)] border border-border shadow-[0_8px_30px_rgba(0,0,0,0.5)] animate-in fade-in slide-in-from-top-1 duration-150"
    onMouseLeave={onClose}
  >
    <p className="text-[9px] font-semibold tracking-widest text-muted-foreground uppercase px-2 py-1">Tile Windows</p>
    {TILE_LAYOUTS.map((t) => (
      <button
        key={t.id}
        onClick={(e) => { e.stopPropagation(); onSelect(t.id); onClose(); }}
        className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-md hover:bg-muted/40 transition-colors text-left cursor-pointer"
      >
        <span className="text-muted-foreground">{t.icon}</span>
        <div>
          <span className="text-xs font-medium text-foreground">{t.label}</span>
          <span className="text-[9px] text-muted-foreground ml-1.5">{t.desc}</span>
        </div>
      </button>
    ))}
  </div>
);

/* ════════════════════════════════════════ */
const AppWindow = ({ window: win, children, noPadding }: AppWindowProps) => {
  const {
    closeWindow, minimizeWindow, maximizeWindow, focusWindow,
    updateWindowPosition, updateWindowSize, snapWindow, unsnapWindow, tileWindows,
  } = useWindows();

  const [hoveredSnap, setHoveredSnap] = useState<SnapZone>(null);
  const [showTileMenu, setShowTileMenu] = useState(false);
  const isDragging = useRef(false);

  const handleDragStart = useCallback(() => {
    isDragging.current = true;
    // If snapped, unsnap on drag start
    if (win.snapZone) {
      unsnapWindow(win.id);
    }
  }, [win.snapZone, win.id, unsnapWindow]);

  const handleDrag = useCallback((_e: any, d: { x: number; y: number }) => {
    const zone = detectSnapZone(d.x + win.width / 2, d.y);
    setHoveredSnap(zone);
  }, [win.width]);

  const handleDragStop = useCallback((_e: any, d: { x: number; y: number }) => {
    isDragging.current = false;
    const zone = detectSnapZone(d.x + win.width / 2, d.y);
    setHoveredSnap(null);
    if (zone) {
      snapWindow(win.id, zone);
    } else {
      updateWindowPosition(win.id, d.x, d.y);
    }
  }, [win.id, win.width, snapWindow, updateWindowPosition]);

  if (win.minimized) return null;

  const isSnapped = !!win.snapZone;
  const snapPreview = getSnapPreviewStyle(hoveredSnap);

  return (
    <>
      {/* Snap zone preview overlay */}
      {isDragging.current && snapPreview && (
        <div style={snapPreview} className="pointer-events-none" />
      )}

      <Rnd
        position={{ x: win.x, y: win.y }}
        size={{ width: win.width, height: win.height }}
        minWidth={380}
        minHeight={260}
        disableDragging={win.maximized}
        enableResizing={!win.maximized && !isSnapped}
        dragHandleClassName="window-drag-handle"
        style={{ zIndex: win.zIndex, transition: isSnapped && !isDragging.current ? "all 250ms cubic-bezier(0.22, 1, 0.36, 1)" : undefined }}
        onDragStart={handleDragStart}
        onDrag={handleDrag}
        onDragStop={handleDragStop}
        onResizeStop={(_e, _dir, ref, _delta, position) => {
          updateWindowSize(win.id, ref.offsetWidth, ref.offsetHeight);
          updateWindowPosition(win.id, position.x, position.y);
        }}
        onMouseDown={() => focusWindow(win.id)}
        className="pointer-events-auto"
        bounds="parent"
      >
        <div className={`flex flex-col h-full bg-surface border border-steel-border overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.4)] ${isSnapped ? "rounded-lg" : "rounded-lg"}`}>
          {/* Title Bar */}
          <div className="window-drag-handle flex items-center justify-between px-4 py-2.5 bg-[hsl(215_30%_12%)] border-b border-steel-border cursor-grab active:cursor-grabbing select-none shrink-0">
            <span className="text-xs font-medium tracking-wide text-muted-foreground">
              {win.title}
            </span>
            <div className="flex items-center gap-2 relative">
              <button
                onClick={(e) => { e.stopPropagation(); minimizeWindow(win.id); }}
                className="w-3.5 h-3.5 flex items-center justify-center rounded-sm text-muted-foreground/50 hover:text-warning hover:bg-warning/10 transition-colors"
                title="Minimize"
              >
                <Minus className="w-3 h-3" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); maximizeWindow(win.id); }}
                onMouseEnter={() => setShowTileMenu(true)}
                className="w-3.5 h-3.5 flex items-center justify-center rounded-sm text-muted-foreground/50 hover:text-success hover:bg-success/10 transition-colors"
                title="Maximize / Tile"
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
              {showTileMenu && (
                <TileMenu
                  onSelect={tileWindows}
                  onClose={() => setShowTileMenu(false)}
                />
              )}
            </div>
          </div>

          {/* Content Area */}
          <div className={`flex-1 overflow-auto ${noPadding ? "" : "p-4"}`} style={{ minHeight: 0 }}>
            {children || (
              <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground/60 text-sm">{win.title}</p>
              </div>
            )}
          </div>
        </div>
      </Rnd>
    </>
  );
};

export default AppWindow;
