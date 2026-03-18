import { useState } from "react";
import { Monitor, BarChart3, Palette, Eye, Zap, Brain, TrendingUp, Lock } from "lucide-react";
import StarField from "@/components/StarField";
import OrionLogo from "@/components/OrionLogo";
import RoleCard from "@/components/RoleCard";
import DesktopShell from "@/components/DesktopShell";
import { WindowProvider } from "@/contexts/WindowContext";
import { NotificationProvider } from "@/contexts/NotificationContext";

const ROLES = [
  { id: "engineer", icon: Monitor, title: "Engineer", description: "Deep work, zero noise" },
  { id: "analyst", icon: BarChart3, title: "Analyst", description: "Data clarity, full focus" },
  { id: "designer", icon: Palette, title: "Designer", description: "Create without interruption" },
  { id: "lead", icon: Eye, title: "Team Lead", description: "Command your team's focus" },
];

const FEATURES = [
  { icon: Zap, title: "Zero Friction Workflow", desc: "Every tool your team needs, unified in one environment. No tab juggling, no context switching." },
  { icon: Brain, title: "Reduced Mental Tax", desc: "Intelligent workspace that adapts to your role—surface what matters, hide what doesn't." },
  { icon: TrendingUp, title: "Measurable Productivity", desc: "Teams using Orion report 40% fewer interruptions and 2x faster project turnaround." },
  { icon: Lock, title: "Enterprise Ready", desc: "SOC 2 compliant, SSO, granular permissions. Built for teams that ship serious software." },
];

const Index = () => {
  const [name, setName] = useState("");
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [booting, setBooting] = useState(false);
  const [booted, setBooted] = useState(false);

  const handleBoot = () => {
    if (!name.trim() || !selectedRole) return;
    setBooting(true);
    setTimeout(() => {
      setBooted(true);
    }, 800);
  };

  if (booted) {
    return (
      <WindowProvider>
        <NotificationProvider>
          <DesktopShell userName={name} role={selectedRole!} />
        </NotificationProvider>
      </WindowProvider>
    );
  }

  return (
    <div className={`relative min-h-screen bg-background overflow-hidden ${booting ? "animate-boot-out" : ""}`}>
      <StarField />

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        <div className="max-w-4xl mx-auto text-center space-y-10">
          <div className="animate-[fade-in_1s_ease-out]">
            <OrionLogo />
          </div>

          <div className="space-y-3 animate-[fade-in_1s_ease-out_0.3s_both]">
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto leading-relaxed">
              The workspace OS that eliminates friction. <br />
              <span className="text-foreground/90 font-medium">Your team&apos;s command center for deep, uninterrupted work.</span>
            </p>
          </div>

          <div className="animate-[fade-in_1s_ease-out_0.5s_both]">
            <label className="block text-xs text-muted-foreground mb-3 font-display tracking-widest uppercase">
              Who are you?
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name..."
              className="w-full max-w-sm mx-auto block bg-transparent border-b border-steel-border text-foreground text-center text-lg py-3 px-4 placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/60 transition-colors duration-300"
            />
          </div>

          <div className="animate-[fade-in_1s_ease-out_0.7s_both]">
            <p className="text-xs text-muted-foreground mb-5 font-display tracking-widest uppercase">
              Select your role
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {ROLES.map((role) => (
                <RoleCard
                  key={role.id}
                  icon={role.icon}
                  title={role.title}
                  description={role.description}
                  selected={selectedRole === role.id}
                  onClick={() => setSelectedRole(role.id)}
                />
              ))}
            </div>
          </div>

          <div className="animate-[fade-in_1s_ease-out_0.9s_both]">
            <button
              onClick={handleBoot}
              disabled={!name.trim() || !selectedRole}
              className={`
                font-display font-semibold text-sm tracking-widest uppercase px-10 py-3.5 rounded-lg transition-all duration-300
                ${
                  name.trim() && selectedRole
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
                    : "bg-muted text-muted-foreground cursor-not-allowed"
                }
              `}
            >
              Boot into Orion
            </button>
          </div>
        </div>

        <div className="relative z-10 w-full max-w-5xl mx-auto mt-32 mb-20 px-4 animate-[fade-in_1s_ease-out_1.1s_both]">
          <h2 className="font-display font-bold text-2xl md:text-3xl tracking-wider text-center text-foreground uppercase mb-4">
            Why Teams Choose Orion
          </h2>
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto text-sm">
            We improve productivity by reducing workplace friction and mental tax throughout the work day.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="bg-surface border border-steel-border rounded-lg p-6 hover:border-muted-foreground/20 transition-all duration-300 hover:-translate-y-0.5"
                >
                  <Icon className="w-5 h-5 text-primary/70 mb-4" />
                  <h3 className="font-display font-semibold text-sm tracking-wider text-foreground uppercase mb-2">
                    {f.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
