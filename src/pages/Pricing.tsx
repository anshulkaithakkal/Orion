import { Check, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import StarField from "@/components/StarField";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";

const PLANS = [
  {
    name: "Starter",
    price: "$0",
    period: "forever",
    description: "For individuals exploring deep work",
    features: [
      "1 user workspace",
      "Focus Dashboard",
      "AI Inbox (10 messages/day)",
      "EOD Digest",
      "Community support",
    ],
    cta: "Get Started Free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$18",
    period: "/user/month",
    description: "For professionals who ship serious work",
    features: [
      "Everything in Starter",
      "Unlimited AI Inbox",
      "Deep Focus Mode + Shield",
      "Priority queue management",
      "Advanced EOD Digest",
      "Slack & GitHub integrations",
      "Email support",
    ],
    cta: "Start Free Trial",
    highlight: true,
  },
  {
    name: "Team",
    price: "$32",
    period: "/user/month",
    description: "For teams that need Command Center",
    features: [
      "Everything in Pro",
      "Command Center dashboard",
      "Smart Interrupt Advisor",
      "Team Focus Reports",
      "AI meeting optimization",
      "Manager analytics & insights",
      "Priority support",
    ],
    cta: "Start Free Trial",
    highlight: false,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For organizations at scale",
    features: [
      "Everything in Team",
      "SSO & SAML",
      "Custom AI model tuning",
      "Dedicated success manager",
      "SLA guarantee (99.99%)",
      "SOC 2 Type II compliance",
      "On-premise deployment option",
    ],
    cta: "Contact Sales",
    highlight: false,
  },
];

const Pricing = () => {
  const navigate = useNavigate();
  return (
  <div className="relative min-h-screen bg-background overflow-hidden">
    <StarField />
    <SiteHeader />

    <div className="relative z-10 pt-32 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="font-display font-bold text-4xl md:text-5xl tracking-wider text-foreground uppercase mb-4">
            Pricing
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Start free. Scale when your team is ready. No credit card required.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-lg border p-6 transition-all duration-300 hover:-translate-y-1 ${
                plan.highlight
                  ? "border-primary/50 bg-primary/5 shadow-[0_0_30px_hsl(var(--primary)/0.1)]"
                  : "border-steel-border bg-surface"
              }`}
            >
              {plan.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-display font-semibold tracking-widest uppercase px-3 py-1 rounded-full bg-primary text-primary-foreground">
                  Most Popular
                </span>
              )}
              <h3 className="font-display font-bold text-lg tracking-wider text-foreground uppercase">
                {plan.name}
              </h3>
              <div className="mt-3 mb-1 flex items-baseline gap-1">
                <span className="text-3xl font-display font-bold text-foreground">{plan.price}</span>
                <span className="text-xs text-muted-foreground">{plan.period}</span>
              </div>
              <p className="text-xs text-muted-foreground mb-6">{plan.description}</p>

              <ul className="space-y-2.5 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-foreground/80">
                    <Check className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => plan.name === "Enterprise" ? window.location.href = "mailto:sales@orion.app" : navigate("/app")}
                className={`w-full py-2.5 rounded-lg text-sm font-medium tracking-wide transition-all duration-200 cursor-pointer ${
                  plan.highlight
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "border border-steel-border text-foreground hover:bg-muted/50 hover:border-muted-foreground/30"
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>

        <div className="text-center mt-16">
          <p className="text-sm text-muted-foreground">
            All plans include a 14-day free trial. No credit card required.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 mt-4 text-sm text-primary hover:text-primary/80 transition-colors"
          >
            Back to home <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>

    <SiteFooter />
  </div>
);

};

export default Pricing;
