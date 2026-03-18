import { LucideIcon } from "lucide-react";

interface RoleCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  selected: boolean;
  onClick: () => void;
}

const RoleCard = ({ icon: Icon, title, description, selected, onClick }: RoleCardProps) => {
  return (
    <button
      onClick={onClick}
      className={`
        group relative flex flex-col items-center gap-3 p-6 rounded-lg border transition-all duration-200 cursor-pointer
        w-full max-w-[180px]
        ${
          selected
            ? "border-primary/60 bg-primary/5 shadow-[0_0_20px_hsl(36_90%_55%/0.1)]"
            : "border-steel-border bg-surface hover:border-muted-foreground/30 hover:-translate-y-0.5"
        }
      `}
    >
      <Icon className={`w-6 h-6 ${selected ? "text-primary" : "text-muted-foreground group-hover:text-foreground"} transition-colors`} />
      <span className="font-display font-semibold text-sm tracking-wider text-foreground uppercase">
        {title}
      </span>
      <span className="text-xs text-muted-foreground text-center leading-relaxed">
        {description}
      </span>
    </button>
  );
};

export default RoleCard;
