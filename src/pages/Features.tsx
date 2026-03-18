import { Zap, Brain, TrendingUp, Lock, Shield, Bot, LayoutDashboard, FileText, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import StarField from "@/components/StarField";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";

const FEATURES = [
  {
    icon: Bot,
    title: "AI Inbox",
    description: "Your AI reads, summarizes, and drafts replies to every message. Approve with one click or let Orion handle it autonomously.",
  },
  {
    icon: Zap,
    title: "Focus Dashboard",
    description: "Real-time focus scoring, deep work timers, and task management in a single view. Know exactly where your energy goes.",
  },
  {
    icon: Shield,
    title: "Orion Shield",
    description: "Intelligent interruption management. Queue non-urgent messages, block distractions, and protect your deep work sessions.",
  },
  {
    icon: LayoutDashboard,
    title: "Command Center",
    description: "Team leads see real-time focus status for every team member. Smart Interrupt Advisor tells you the best time to reach someone.",
  },
  {
    icon: Brain,
    title: "Smart Interrupt Advisor",
    description: "AI analyzes team focus states and recommends whether to send now or queue for later. Reduce team interruptions by 40%.",
  },
  {
    icon: FileText,
    title: "AI Digest Reports",
    description: "End-of-day summaries generated automatically. Tasks completed, messages handled, and tomorrow's focus plan — delivered in seconds.",
  },
  {
    icon: TrendingUp,
    title: "Productivity Analytics",
    description: "Track focus trends, interruption patterns, and deep work hours over time. Data-driven insights to optimize your workflow.",
  },
  {
    icon: Lock,
    title: "Enterprise Security",
    description: "SOC 2 compliant, SSO, SAML, granular permissions. Built for teams that ship serious software at scale.",
  },
];

const Features = () => (
  <div className="relative min-h-screen bg-background overflow-hidden">
    <StarField />
    <SiteHeader />

    <div className="relative z-10 pt-32 pb-20 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="font-display font-bold text-4xl md:text-5xl tracking-wider text-foreground uppercase mb-4">
            Features
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Every tool your team needs for deep, uninterrupted work — unified in one intelligent workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-surface border border-steel-border rounded-lg p-6 hover:border-muted-foreground/20 transition-all duration-300 hover:-translate-y-0.5 group"
              >
                <Icon className="w-5 h-5 text-primary/70 mb-4 group-hover:text-primary transition-colors" />
                <h3 className="font-display font-semibold text-sm tracking-wider text-foreground uppercase mb-2">
                  {f.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.description}</p>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-16">
          <Link
            to="/pricing"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-lg bg-primary text-primary-foreground font-display font-semibold text-sm tracking-widest uppercase hover:bg-primary/90 transition-colors"
          >
            View Pricing <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>

    <SiteFooter />
  </div>
);

export default Features;
