import StarField from "@/components/StarField";

interface DesktopShellProps {
  userName: string;
  role: string;
}

const DesktopShell = ({ userName, role }: DesktopShellProps) => {
  const roleLabels: Record<string, string> = {
    engineer: "Engineer",
    analyst: "Analyst",
    designer: "Designer",
    lead: "Team Lead",
  };

  return (
    <div className="relative h-screen w-screen bg-background overflow-hidden animate-boot-in">
      <StarField />

      {/* Top Menu Bar */}
      <div className="relative z-20 flex items-center justify-between px-6 py-2 bg-surface/80 backdrop-blur-md border-b border-steel-border">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <div className="w-2.5 h-2.5 rounded-full bg-primary -translate-y-0.5" />
            <div className="w-2 h-2 rounded-full bg-primary -translate-y-1" />
          </div>
          <span className="font-display font-bold text-xs tracking-[0.2em] text-foreground uppercase">
            Orion
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-muted-foreground">
            {roleLabels[role] || role}
          </span>
          <span className="text-xs text-foreground font-medium">{userName}</span>
        </div>
      </div>

      {/* Desktop Area */}
      <div className="relative z-10 flex items-center justify-center h-[calc(100vh-100px)]">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground text-sm font-display tracking-wider uppercase">
            Welcome to Orion, {userName}
          </p>
          <p className="text-muted-foreground/60 text-xs">
            Your workspace is ready. Apps coming soon.
          </p>
        </div>
      </div>

      {/* Bottom Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20">
        <div className="flex items-center gap-3 px-6 py-3 bg-surface/80 backdrop-blur-md border border-steel-border rounded-2xl">
          {["📁", "💬", "📊", "⚙️"].map((icon, i) => (
            <button
              key={i}
              className="w-11 h-11 flex items-center justify-center rounded-xl bg-muted/50 hover:bg-primary/20 hover:scale-110 transition-all duration-200 text-lg cursor-pointer"
            >
              {icon}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DesktopShell;
