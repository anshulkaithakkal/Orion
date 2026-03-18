import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Monitor, BarChart3, Palette, Eye } from "lucide-react";
import StarField from "@/components/StarField";
import OrionLogo from "@/components/OrionLogo";
import RoleCard from "@/components/RoleCard";
import DesktopShell from "@/components/DesktopShell";
import BootSequence from "@/components/BootSequence";
import { WindowProvider } from "@/contexts/WindowContext";
import { NotificationProvider } from "@/contexts/NotificationContext";

const ROLES = [
  { id: "engineer", icon: Monitor, title: "Engineer", description: "Deep work, zero noise" },
  { id: "analyst", icon: BarChart3, title: "Analyst", description: "Data clarity, full focus" },
  { id: "designer", icon: Palette, title: "Designer", description: "Create without interruption" },
  { id: "lead", icon: Eye, title: "Team Lead", description: "Command your team's focus" },
];

type DemoMode = "select" | "booting" | "desktop";

const DemoPage = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<DemoMode>("select");
  const [demoName, setDemoName] = useState("");
  const [demoRole, setDemoRole] = useState<string | null>(null);

  if (mode === "booting") {
    return <BootSequence userName={demoName} onComplete={() => setMode("desktop")} />;
  }

  if (mode === "desktop") {
    return (
      <WindowProvider>
        <NotificationProvider>
          <DesktopShell userName={demoName} role={demoRole!} isDemo onSignOut={() => navigate("/")} />
        </NotificationProvider>
      </WindowProvider>
    );
  }

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <StarField />
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        <div className="max-w-4xl mx-auto text-center space-y-10">
          <div className="animate-[fade-in_1s_ease-out]"><OrionLogo /></div>
          <div className="space-y-3 animate-[fade-in_0.6s_ease-out_0.2s_both]">
            <span className="inline-block text-[10px] font-display font-semibold tracking-widest uppercase px-3 py-1 rounded-full bg-secondary/10 text-secondary border border-secondary/20 mb-2">Demo Mode</span>
            <p className="text-muted-foreground text-sm">Explore Orion with sample data. No account required.</p>
          </div>
          <div className="animate-[fade-in_0.6s_ease-out_0.3s_both]">
            <label className="block text-xs text-muted-foreground mb-3 font-display tracking-widest uppercase">Your Name</label>
            <input
              type="text" value={demoName} onChange={(e) => setDemoName(e.target.value)}
              placeholder="Enter your name..."
              className="w-full max-w-sm mx-auto block bg-transparent border-b border-steel-border text-foreground text-center text-lg py-3 px-4 placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/60 transition-colors duration-300"
            />
          </div>
          <div className="animate-[fade-in_0.6s_ease-out_0.4s_both]">
            <p className="text-xs text-muted-foreground mb-5 font-display tracking-widest uppercase">Select your role</p>
            <div className="flex flex-wrap justify-center gap-4">
              {ROLES.map((role) => (
                <RoleCard key={role.id} icon={role.icon} title={role.title} description={role.description} selected={demoRole === role.id} onClick={() => setDemoRole(role.id)} />
              ))}
            </div>
          </div>
          <div className="flex items-center justify-center gap-4 animate-[fade-in_0.6s_ease-out_0.5s_both]">
            <button
              onClick={() => { if (demoName.trim() && demoRole) setMode("booting"); }}
              disabled={!demoName.trim() || !demoRole}
              className={`font-display font-semibold text-sm tracking-widest uppercase px-10 py-3.5 rounded-lg transition-all duration-300 ${
                demoName.trim() && demoRole
                  ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-[0_0_20px_hsl(var(--primary)/0.3)] cursor-pointer"
                  : "bg-muted text-muted-foreground cursor-not-allowed"
              }`}
            >Boot into Orion</button>
            <button onClick={() => navigate("/")} className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer">Back</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DemoPage;
