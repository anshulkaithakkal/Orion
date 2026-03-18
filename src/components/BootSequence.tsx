import { useState, useEffect } from "react";
import { Shield } from "lucide-react";

interface BootSequenceProps {
  onComplete: () => void;
  userName: string;
}

const BootSequence = ({ onComplete, userName }: BootSequenceProps) => {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("Initializing Orion OS...");

  useEffect(() => {
    const stages = [
      { at: 15, text: "Loading workspace modules..." },
      { at: 35, text: "Connecting to Orion Shield..." },
      { at: 55, text: "Syncing AI inbox..." },
      { at: 75, text: `Configuring workspace for ${userName}...` },
      { at: 90, text: "Almost ready..." },
    ];

    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 1.5 + Math.random() * 2;
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 300);
          return 100;
        }
        const stage = stages.find((s) => prev < s.at && next >= s.at);
        if (stage) setStatusText(stage.text);
        return next;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [onComplete, userName]);

  return (
    <div className="fixed inset-0 z-[300] bg-background flex flex-col items-center justify-center">
      {/* Logo */}
      <div className="flex flex-col items-center gap-6 mb-12">
        <div className="relative">
          <div
            className="absolute inset-0 blur-3xl rounded-full"
            style={{
              background: "radial-gradient(circle, hsl(36 90% 55% / 0.25) 0%, transparent 70%)",
              width: "160px",
              height: "160px",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              animation: "glow-pulse 2s ease-in-out infinite",
            }}
          />
          <div className="relative flex items-center gap-2.5 py-3">
            <div className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_10px_hsl(var(--primary)/0.8)]" />
            <div className="w-3.5 h-3.5 rounded-full bg-primary shadow-[0_0_14px_hsl(var(--primary)/0.9)] -translate-y-1.5" />
            <div className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_10px_hsl(var(--primary)/0.8)] -translate-y-3" />
          </div>
        </div>
        <h1 className="font-display font-bold text-2xl tracking-[0.3em] text-foreground uppercase">
          ORION
        </h1>
      </div>

      {/* Progress */}
      <div className="w-72 space-y-3">
        <div className="h-1 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-primary/80 transition-all duration-100 ease-out"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-3 h-3 text-primary/60" />
            <p className="text-[10px] text-muted-foreground tracking-wider">{statusText}</p>
          </div>
          <span className="text-[10px] text-muted-foreground font-mono tabular-nums">
            {Math.min(Math.round(progress), 100)}%
          </span>
        </div>
      </div>
    </div>
  );
};

export default BootSequence;
