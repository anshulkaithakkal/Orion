import { useState } from "react";
import { Monitor, BarChart3, Palette, Eye, Zap, Brain, TrendingUp, Lock, ArrowRight, Users, Bot, Shield } from "lucide-react";
import StarField from "@/components/StarField";
import OrionLogo from "@/components/OrionLogo";
import RoleCard from "@/components/RoleCard";
import DesktopShell from "@/components/DesktopShell";
import BootSequence from "@/components/BootSequence";
import LoginPage from "@/components/auth/LoginPage";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import { WindowProvider } from "@/contexts/WindowContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";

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

const TESTIMONIALS = [
  { quote: "Orion cut our team's context-switching by 60%. We shipped our biggest release in half the time.", author: "Sarah Chen", role: "VP Engineering, Dataflow" },
  { quote: "The AI Inbox alone saves me 90 minutes every day. I can't imagine going back.", author: "Marcus Rivera", role: "Senior Engineer, Nexus" },
  { quote: "Command Center changed how I lead. I finally know when it's safe to interrupt someone.", author: "Priya Sharma", role: "Engineering Manager, Vertex" },
];

const HOW_IT_WORKS = [
  { step: "01", icon: Users, title: "Choose Your Role", desc: "Orion adapts to your workflow — whether you're an IC or a team lead." },
  { step: "02", icon: Shield, title: "Activate Orion Shield", desc: "AI manages your queue, blocks distractions, and protects deep work." },
  { step: "03", icon: Bot, title: "Let AI Handle the Rest", desc: "Orion reads, summarizes, and drafts replies. You approve with one click." },
];

type AppMode = "landing" | "demo-select" | "login" | "booting" | "desktop" | "auth-booting" | "auth-desktop";

const Index = () => {
  const { profile, signOut } = useAuth();
  const [mode, setMode] = useState<AppMode>("landing");
  const [demoName, setDemoName] = useState("");
  const [demoRole, setDemoRole] = useState<string | null>(null);

  // Authenticated user flow
  if (profile && (mode === "landing" || mode === "login")) {
    // User just logged in — start boot sequence
    return (
      <BootSequence
        userName={profile.display_name}
        onComplete={() => setMode("auth-desktop")}
      />
    );
  }

  if (mode === "auth-desktop" && profile) {
    return (
      <WindowProvider>
        <NotificationProvider>
          <DesktopShell
            userName={profile.display_name}
            role={profile.role}
            onSignOut={signOut}
          />
        </NotificationProvider>
      </WindowProvider>
    );
  }

  // Login page
  if (mode === "login") {
    return <LoginPage onDemoMode={() => setMode("demo-select")} />;
  }

  // Demo boot sequence
  if (mode === "booting") {
    return (
      <BootSequence
        userName={demoName}
        onComplete={() => setMode("desktop")}
      />
    );
  }

  // Demo desktop
  if (mode === "desktop") {
    return (
      <WindowProvider>
        <NotificationProvider>
          <DesktopShell userName={demoName} role={demoRole!} isDemo />
        </NotificationProvider>
      </WindowProvider>
    );
  }

  // Demo role select
  if (mode === "demo-select") {
    return (
      <div className="relative min-h-screen bg-background overflow-hidden">
        <StarField />
        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
          <div className="max-w-4xl mx-auto text-center space-y-10">
            <div className="animate-[fade-in_1s_ease-out]">
              <OrionLogo />
            </div>
            <div className="space-y-3 animate-[fade-in_0.6s_ease-out_0.2s_both]">
              <span className="inline-block text-[10px] font-display font-semibold tracking-widest uppercase px-3 py-1 rounded-full bg-secondary/10 text-secondary border border-secondary/20 mb-2">
                Demo Mode
              </span>
              <p className="text-muted-foreground text-sm">
                Explore Orion with sample data. No account required.
              </p>
            </div>

            <div className="animate-[fade-in_0.6s_ease-out_0.3s_both]">
              <label className="block text-xs text-muted-foreground mb-3 font-display tracking-widest uppercase">
                Your Name
              </label>
              <input
                type="text"
                value={demoName}
                onChange={(e) => setDemoName(e.target.value)}
                placeholder="Enter your name..."
                className="w-full max-w-sm mx-auto block bg-transparent border-b border-steel-border text-foreground text-center text-lg py-3 px-4 placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/60 transition-colors duration-300"
              />
            </div>

            <div className="animate-[fade-in_0.6s_ease-out_0.4s_both]">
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
                    selected={demoRole === role.id}
                    onClick={() => setDemoRole(role.id)}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center gap-4 animate-[fade-in_0.6s_ease-out_0.5s_both]">
              <button
                onClick={() => {
                  if (demoName.trim() && demoRole) setMode("booting");
                }}
                disabled={!demoName.trim() || !demoRole}
                className={`font-display font-semibold text-sm tracking-widest uppercase px-10 py-3.5 rounded-lg transition-all duration-300 ${
                  demoName.trim() && demoRole
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-[0_0_20px_hsl(var(--primary)/0.3)] cursor-pointer"
                    : "bg-muted text-muted-foreground cursor-not-allowed"
                }`}
              >
                Boot into Orion
              </button>
              <button
                onClick={() => setMode("landing")}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Landing page
  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <StarField />
      <SiteHeader />

      {/* Hero */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 pt-14">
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

          {/* Two CTAs */}
          <div className="flex items-center justify-center gap-4 animate-[fade-in_1s_ease-out_0.5s_both]">
            <button
              onClick={() => setMode("login")}
              className="font-display font-semibold text-sm tracking-widest uppercase px-8 py-3.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-[0_0_20px_hsl(var(--primary)/0.3)] transition-all duration-300 cursor-pointer"
            >
              Sign In
            </button>
            <button
              onClick={() => setMode("demo-select")}
              className="font-display font-semibold text-sm tracking-widest uppercase px-8 py-3.5 rounded-lg border border-steel-border text-foreground hover:bg-muted/50 hover:border-muted-foreground/30 transition-all duration-300 cursor-pointer"
            >
              Try Demo
            </button>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <section className="relative z-10 w-full max-w-5xl mx-auto py-24 px-4">
        <h2 className="font-display font-bold text-2xl md:text-3xl tracking-wider text-center text-foreground uppercase mb-4">
          How It Works
        </h2>
        <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto text-sm">
          Three steps to eliminating workplace friction forever.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="text-center">
                <div className="w-14 h-14 rounded-full border border-steel-border bg-surface flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-primary/80" />
                </div>
                <span className="text-[10px] font-display font-bold text-primary tracking-widest">{item.step}</span>
                <h3 className="font-display font-semibold text-sm tracking-wider text-foreground uppercase mt-1 mb-2">{item.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 w-full max-w-5xl mx-auto pb-24 px-4">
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
                className="bg-surface border border-steel-border rounded-lg p-6 hover:border-muted-foreground/20 transition-all duration-300 hover:-translate-y-0.5 group"
              >
                <Icon className="w-5 h-5 text-primary/70 mb-4 group-hover:text-primary transition-colors" />
                <h3 className="font-display font-semibold text-sm tracking-wider text-foreground uppercase mb-2">
                  {f.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
        <div className="text-center mt-10">
          <Link
            to="/features"
            className="inline-flex items-center gap-1.5 text-sm text-primary hover:text-primary/80 transition-colors font-medium"
          >
            See all features <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative z-10 w-full max-w-5xl mx-auto pb-24 px-4">
        <h2 className="font-display font-bold text-2xl md:text-3xl tracking-wider text-center text-foreground uppercase mb-12">
          Trusted by Builders
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <div
              key={i}
              className="bg-surface border border-steel-border rounded-lg p-6 border-l-2 border-l-primary/40"
            >
              <p className="text-xs text-foreground/80 leading-relaxed italic mb-4">&ldquo;{t.quote}&rdquo;</p>
              <div>
                <p className="text-xs font-medium text-foreground">{t.author}</p>
                <p className="text-[10px] text-muted-foreground">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 w-full max-w-3xl mx-auto pb-24 px-4 text-center">
        <div className="bg-surface border border-steel-border rounded-xl p-10">
          <h2 className="font-display font-bold text-2xl tracking-wider text-foreground uppercase mb-3">
            Ready to Eliminate Friction?
          </h2>
          <p className="text-sm text-muted-foreground mb-8 max-w-lg mx-auto">
            Join 12,000+ teams already using Orion to protect deep work and ship faster.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              to="/pricing"
              className="px-8 py-3 rounded-lg bg-primary text-primary-foreground font-display font-semibold text-sm tracking-widest uppercase hover:bg-primary/90 hover:shadow-[0_0_20px_hsl(var(--primary)/0.3)] transition-all"
            >
              View Pricing
            </Link>
            <button
              onClick={() => setMode("demo-select")}
              className="px-8 py-3 rounded-lg border border-steel-border text-foreground font-display font-semibold text-sm tracking-widest uppercase hover:bg-muted/50 hover:border-muted-foreground/30 transition-all cursor-pointer"
            >
              Try Demo
            </button>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
};

export default Index;
