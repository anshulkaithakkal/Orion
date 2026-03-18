interface RoleCardProps {
  emoji: string;
  title: string;
  description: string;
  selected: boolean;
  onClick: () => void;
}

const RoleCard = ({ emoji, title, description, selected, onClick }: RoleCardProps) => {
  return (
    <button
      onClick={onClick}
      className={`
        group relative flex flex-col items-center gap-3 p-6 rounded-lg border transition-all duration-200 cursor-pointer
        w-full max-w-[180px]
        ${
          selected
            ? "border-primary bg-primary/10 shadow-[0_0_20px_hsl(36_90%_55%/0.15)]"
            : "border-steel-border bg-surface hover:border-primary/60 hover:shadow-[0_0_15px_hsl(36_90%_55%/0.1)] hover:-translate-y-1"
        }
      `}
    >
      <span className="text-3xl">{emoji}</span>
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
