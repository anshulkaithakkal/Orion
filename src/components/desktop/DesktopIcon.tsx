import { useCallback, useRef } from "react";

interface DesktopIconProps {
  emoji: string;
  label: string;
  onDoubleClick: () => void;
}

const DesktopIcon = ({ emoji, label, onDoubleClick }: DesktopIconProps) => {
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickCountRef = useRef(0);

  const handleClick = useCallback(() => {
    clickCountRef.current += 1;
    if (clickCountRef.current === 2) {
      clickCountRef.current = 0;
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      onDoubleClick();
    } else {
      clickTimerRef.current = setTimeout(() => {
        clickCountRef.current = 0;
      }, 400);
    }
  }, [onDoubleClick]);

  return (
    <button
      onClick={handleClick}
      className="flex flex-col items-center gap-1.5 p-3 rounded-xl w-20 cursor-pointer select-none transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_0_20px_hsl(var(--primary)/0.3)] group"
    >
      <div className="w-14 h-14 rounded-xl bg-surface border border-steel-border flex items-center justify-center text-2xl group-hover:border-primary/40 transition-colors duration-200">
        {emoji}
      </div>
      <span className="text-[10px] text-muted-foreground font-medium tracking-wide group-hover:text-foreground transition-colors">
        {label}
      </span>
    </button>
  );
};

export default DesktopIcon;
