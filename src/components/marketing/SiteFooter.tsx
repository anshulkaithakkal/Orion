import { Link } from "react-router-dom";

const SiteFooter = () => (
  <footer className="relative z-10 border-t border-steel-border bg-surface/50 backdrop-blur-sm">
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
        <div>
          <h4 className="font-display font-semibold text-xs tracking-widest text-foreground uppercase mb-4">Product</h4>
          <div className="space-y-2.5">
            <Link to="/features" className="block text-xs text-muted-foreground hover:text-foreground transition-colors">Features</Link>
            <Link to="/pricing" className="block text-xs text-muted-foreground hover:text-foreground transition-colors">Pricing</Link>
            <span className="block text-xs text-muted-foreground">Integrations</span>
            <span className="block text-xs text-muted-foreground">Changelog</span>
          </div>
        </div>
        <div>
          <h4 className="font-display font-semibold text-xs tracking-widest text-foreground uppercase mb-4">Company</h4>
          <div className="space-y-2.5">
            <Link to="/about" className="block text-xs text-muted-foreground hover:text-foreground transition-colors">About</Link>
            <span className="block text-xs text-muted-foreground">Careers</span>
            <span className="block text-xs text-muted-foreground">Blog</span>
            <span className="block text-xs text-muted-foreground">Press</span>
          </div>
        </div>
        <div>
          <h4 className="font-display font-semibold text-xs tracking-widest text-foreground uppercase mb-4">Resources</h4>
          <div className="space-y-2.5">
            <span className="block text-xs text-muted-foreground">Documentation</span>
            <span className="block text-xs text-muted-foreground">API Reference</span>
            <span className="block text-xs text-muted-foreground">Community</span>
            <span className="block text-xs text-muted-foreground">Support</span>
          </div>
        </div>
        <div>
          <h4 className="font-display font-semibold text-xs tracking-widest text-foreground uppercase mb-4">Legal</h4>
          <div className="space-y-2.5">
            <span className="block text-xs text-muted-foreground">Privacy Policy</span>
            <span className="block text-xs text-muted-foreground">Terms of Service</span>
            <span className="block text-xs text-muted-foreground">Security</span>
            <span className="block text-xs text-muted-foreground">SOC 2 Compliance</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-8 border-t border-steel-border">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5">
            <div className="w-1 h-1 rounded-full bg-primary" />
            <div className="w-1.5 h-1.5 rounded-full bg-primary -translate-y-0.5" />
            <div className="w-1 h-1 rounded-full bg-primary -translate-y-1" />
          </div>
          <span className="font-display font-bold text-[10px] tracking-[0.15em] text-muted-foreground uppercase">
            Orion OS
          </span>
        </div>
        <p className="text-[10px] text-muted-foreground">
          © {new Date().getFullYear()} Orion Technologies, Inc. All rights reserved.
        </p>
      </div>
    </div>
  </footer>
);

export default SiteFooter;
