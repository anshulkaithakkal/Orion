import { LucideIcon } from "lucide-react";

interface DesktopIconProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}

const DesktopIcon = ({ icon: Icon, label, onClick }: DesktopIconProps) => {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2 p-3 rounded-xl w-20 cursor-pointer select-none transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted/30 active:scale-95 group"
    >
      <div className="w-12 h-12 rounded-xl bg-surface/80 border border-steel-border flex items-center justify-center group-hover:border-muted-foreground/30 transition-colors duration-200">
        <Icon className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors duration-200" />
      </div>
      <span className="text-[10px] text-muted-foreground font-medium tracking-wide group-hover:text-foreground/80 transition-colors leading-tight text-center">
        {label}
      </span>
    </button>
  );
};

export default DesktopIcon;
