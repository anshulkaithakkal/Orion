import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import StarField from "@/components/StarField";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";

const STATS = [
  { value: "40%", label: "Fewer Interruptions" },
  { value: "2x", label: "Faster Turnaround" },
  { value: "12k+", label: "Teams Worldwide" },
  { value: "99.99%", label: "Uptime SLA" },
];

const TEAM = [
  { name: "Alex Chen", role: "CEO & Co-founder", bio: "Ex-Google, 10 years building productivity tools. Obsessed with eliminating workplace friction.", color: "from-primary/20 to-primary/5" },
  { name: "Jordan Lee", role: "CTO & Co-founder", bio: "Former Slack infrastructure lead. Believes the best tool is the one that gets out of your way.", color: "from-secondary/20 to-secondary/5" },
  { name: "Mara Singh", role: "Head of AI", bio: "PhD in NLP from Stanford. Building AI that understands work context, not just keywords.", color: "from-success/20 to-success/5" },
  { name: "Riley Okafor", role: "Head of Design", bio: "Led design at Figma. Crafting interfaces that feel as natural as thought.", color: "from-warning/20 to-warning/5" },
];

const About = () => (
  <div className="relative min-h-screen bg-background overflow-hidden">
    <StarField />
    <SiteHeader />

    <div className="relative z-10 pt-32 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Hero */}
        <div className="text-center mb-20">
          <h1 className="font-display font-bold text-4xl md:text-5xl tracking-wider text-foreground uppercase mb-6">
            About Orion
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            We started Orion because we were tired of losing our best thinking to pings, tabs, and context switches.
            The modern workplace optimizes for responsiveness over results. We're changing that.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20">
          {STATS.map((s) => (
            <div key={s.label} className="bg-surface border border-steel-border rounded-lg p-5 text-center hover:border-primary/30 transition-colors">
              <div className="text-2xl font-display font-bold text-primary mb-1">{s.value}</div>
              <div className="text-[10px] text-muted-foreground font-medium tracking-wider uppercase">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Mission */}
        <div className="bg-surface border border-steel-border rounded-lg p-8 mb-20 border-l-2 border-l-primary">
          <h2 className="font-display font-bold text-xl tracking-wider text-foreground uppercase mb-4">Our Mission</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Orion exists to give knowledge workers their time back. We believe that deep, focused work is the most valuable activity
            in any organization — and that most tools actively work against it. Our AI-powered workspace OS protects your team's attention,
            automates the busywork, and surfaces only what truly matters. We're building the operating system for how the best teams will
            work in 2030.
          </p>
        </div>

        {/* Team */}
        <div className="mb-20">
          <h2 className="font-display font-bold text-2xl tracking-wider text-foreground uppercase mb-8 text-center">
            The Team
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {TEAM.map((t) => (
              <div key={t.name} className="bg-surface border border-steel-border rounded-lg p-6 hover:border-muted-foreground/20 transition-all duration-300 group">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center mb-4 group-hover:scale-105 transition-transform`}>
                  <span className="text-sm font-display font-bold text-foreground">
                    {t.name.split(" ").map((n) => n[0]).join("")}
                  </span>
                </div>
                <h3 className="font-display font-semibold text-sm tracking-wider text-foreground uppercase">{t.name}</h3>
                <p className="text-[10px] text-primary font-medium tracking-wider uppercase mt-0.5 mb-2">{t.role}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{t.bio}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            to="/pricing"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-lg bg-primary text-primary-foreground font-display font-semibold text-sm tracking-widest uppercase hover:bg-primary/90 transition-colors"
          >
            Get Started <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>

    <SiteFooter />
  </div>
);

export default About;
