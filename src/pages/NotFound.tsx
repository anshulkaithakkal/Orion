import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import StarField from "@/components/StarField";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="relative min-h-screen bg-background overflow-hidden flex items-center justify-center px-4">
      <StarField />
      <div className="relative z-10 text-center max-w-md">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary)/0.8)]" />
          <div className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_10px_hsl(var(--primary)/0.9)] -translate-y-1" />
          <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_hsl(var(--primary)/0.8)] -translate-y-2" />
        </div>
        <h1 className="font-display font-bold text-7xl tracking-wider text-foreground mb-2">404</h1>
        <p className="text-muted-foreground text-sm mb-2">Signal lost. This sector doesn't exist.</p>
        <p className="text-muted-foreground/50 text-xs mb-8 font-mono">{location.pathname}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-display font-semibold text-sm tracking-widest uppercase hover:bg-primary/90 hover:shadow-[0_0_20px_hsl(var(--primary)/0.3)] transition-all"
        >
          Return to Base
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
