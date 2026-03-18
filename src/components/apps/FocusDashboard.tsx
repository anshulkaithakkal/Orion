import { useState, useEffect, useCallback } from "react";
import { Check, Clock, Shield, Zap, FileText, ArrowRight } from "lucide-react";
import { useWindows } from "@/contexts/WindowContext";
import { useUser } from "@/contexts/UserContext";

// --- Circular Ring Chart ---
const FocusRing = ({ score }: { score: number }) => {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circumference);

  useEffect(() => {
    const timer = setTimeout(() => {
      setOffset(circumference - (score / 100) * circumference);
    }, 300);
    return () => clearTimeout(timer);
  }, [score, circumference]);

  return (
    <div className="relative w-24 h-24">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
        <circle cx="48" cy="48" r={radius} fill="none" stroke="hsl(var(--steel-border))" strokeWidth="6" />
        <circle
          cx="48" cy="48" r={radius} fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-lg font-display font-bold text-foreground">{score}%</span>
      </div>
    </div>
  );
};

// --- Types ---
interface Task {
  id: string;
  title: string;
  priority: "P0" | "P1" | "P2";
  estimate: string;
  done: boolean;
}

interface QueueItem {
  id: string;
  sender: string;
  message: string;
  priority: "P0" | "P1" | "P2";
}

const ROLE_TASKS: Record<string, Task[]> = {
  engineer: [
    { id: "t1", title: "Auth refactor — final edge cases", priority: "P1", estimate: "2h", done: false },
    { id: "t2", title: "Review Devon's PR #247", priority: "P2", estimate: "30m", done: false },
    { id: "t3", title: "Update API documentation", priority: "P2", estimate: "45m", done: false },
  ],
  analyst: [
    { id: "t1", title: "Q3 revenue model update", priority: "P1", estimate: "1.5h", done: false },
    { id: "t2", title: "Churn analysis dashboard", priority: "P2", estimate: "2h", done: false },
    { id: "t3", title: "Weekly KPI summary", priority: "P2", estimate: "30m", done: false },
  ],
  designer: [
    { id: "t1", title: "Onboarding flow redesign", priority: "P1", estimate: "2h", done: false },
    { id: "t2", title: "Component library audit", priority: "P2", estimate: "1h", done: false },
    { id: "t3", title: "Icon set refinement", priority: "P2", estimate: "45m", done: false },
  ],
};

const QUEUE_ITEMS: QueueItem[] = [
  { id: "q1", sender: "MK", message: "Hey, can you review the latest deploy? There's a...", priority: "P2" },
  { id: "q2", sender: "SL", message: "Meeting invite: Sprint retrospective moved to...", priority: "P2" },
  { id: "q3", sender: "JD", message: "Quick question about the auth token refresh...", priority: "P1" },
  { id: "q4", sender: "AR", message: "FYI — design system update pushed to staging...", priority: "P2" },
];

const PRIORITY_STYLES: Record<string, string> = {
  P0: "bg-destructive/15 text-destructive",
  P1: "bg-warning/15 text-warning",
  P2: "bg-secondary/15 text-secondary",
};

// --- Shield Overlay ---
const ShieldOverlay = ({ onDone }: { onDone: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onDone, 1400);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-background/70"
      style={{ animation: "shield-flash 1.4s ease-in-out forwards" }}
    >
      <div
        className="flex flex-col items-center gap-4"
        style={{ animation: "shield-icon-enter 1.4s ease-out forwards" }}
      >
        <div className="relative">
          <Shield className="w-16 h-16 text-primary drop-shadow-[0_0_24px_hsl(var(--primary)/0.6)]" />
          <div className="absolute inset-0 blur-2xl bg-primary/20 rounded-full" />
        </div>
        <h2 className="font-display font-bold text-xl tracking-[0.2em] text-foreground uppercase">
          Orion Shield Activated
        </h2>
        <p className="text-xs text-muted-foreground tracking-wider">
          All non-critical interruptions are now queued
        </p>
      </div>
    </div>
  );
};

// --- Main Component ---
const FocusDashboard = () => {
  const { user } = useUser();
  const { openWindow } = useWindows();
  const role = user?.role || "engineer";

  const [focusScore] = useState(78);
  const [interruptions] = useState(2);
  const [deepFocus, setDeepFocus] = useState(false);
  const [showShieldOverlay, setShowShieldOverlay] = useState(false);
  const [tasks, setTasks] = useState<Task[]>(ROLE_TASKS[role] || ROLE_TASKS.engineer);
  const [elapsed, setElapsed] = useState(0);

  // Live focus timer
  useEffect(() => {
    const timer = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (secs: number) => {
    const h = String(Math.floor(secs / 3600)).padStart(2, "0");
    const m = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
    const s = String(secs % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }, []);

  const handleDeepFocusToggle = useCallback(() => {
    if (!deepFocus) {
      setShowShieldOverlay(true);
      setDeepFocus(true);
    } else {
      setDeepFocus(false);
    }
  }, [deepFocus]);

  return (
    <>
      {showShieldOverlay && (
        <ShieldOverlay onDone={() => setShowShieldOverlay(false)} />
      )}

      <div className="space-y-6 pb-4">
        {/* Stat Cards */}
        <div className="grid grid-cols-3 gap-3">
          {/* Focus Score */}
          <div className="bg-background/50 border border-steel-border rounded-lg p-4 flex flex-col items-center gap-2">
            <FocusRing score={focusScore} />
            <span className="text-[10px] text-muted-foreground font-medium tracking-wider uppercase">Focus Score</span>
          </div>

          {/* Time in Focus */}
          <div className="bg-background/50 border border-steel-border rounded-lg p-4 flex flex-col items-center justify-center gap-2">
            <Clock className="w-5 h-5 text-secondary mb-1" />
            <span className="text-2xl font-mono font-bold text-secondary tabular-nums">{formatTime(elapsed)}</span>
            <span className="text-[10px] text-muted-foreground font-medium tracking-wider uppercase">Deep Work Today</span>
          </div>

          {/* Interruptions */}
          <div className="bg-background/50 border border-steel-border rounded-lg p-4 flex flex-col items-center justify-center gap-2">
            <Zap className={`w-5 h-5 mb-1 ${interruptions > 3 ? "text-destructive" : "text-muted-foreground"}`} />
            <span className={`text-3xl font-display font-bold ${interruptions > 3 ? "text-destructive" : "text-foreground"}`}>
              {interruptions}
            </span>
            <span className="text-[10px] text-muted-foreground font-medium tracking-wider uppercase">Focus Breaks</span>
          </div>
        </div>

        {/* Deep Focus Toggle */}
        <div className={`bg-background/50 border rounded-lg p-5 flex flex-col items-center gap-3 transition-all duration-500 ${
          deepFocus ? "border-primary/30 shadow-[0_0_30px_hsl(var(--primary)/0.08)]" : "border-steel-border"
        }`}>
          <button
            onClick={handleDeepFocusToggle}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div
              className={`relative w-14 h-7 rounded-full transition-all duration-500 ease-out ${
                deepFocus ? "bg-primary shadow-[0_0_20px_hsl(var(--primary)/0.5),0_0_40px_hsl(var(--primary)/0.2)]" : "bg-muted"
              }`}
            >
              <div
                className={`absolute top-0.5 w-6 h-6 rounded-full transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                  deepFocus ? "left-[calc(100%-1.625rem)] bg-primary-foreground scale-110" : "left-0.5 bg-foreground scale-100"
                }`}
              />
            </div>
            <span className={`text-sm font-medium tracking-wide transition-colors duration-300 ${deepFocus ? "text-primary" : "text-muted-foreground"}`}>
              Deep Focus: {deepFocus ? "Active" : "Off"}
            </span>
          </button>

          {deepFocus && (
            <div className="w-full mt-2 px-4 py-2.5 rounded-lg border border-secondary/30 bg-secondary/5 flex items-center gap-2 animate-fade-in">
              <Shield className="w-4 h-4 text-secondary shrink-0" />
              <span className="text-xs text-secondary">
                Orion Shield Active — AI handling your queue ({QUEUE_ITEMS.length} items)
              </span>
            </div>
          )}
        </div>

        {/* Two Columns: Tasks + AI Queue */}
        <div className="grid grid-cols-2 gap-3">
          {/* Today's Tasks */}
          <div className="bg-background/50 border border-steel-border rounded-lg p-4">
            <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase mb-3">Today's Tasks</h3>
            <div className="space-y-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className={`flex items-start gap-2.5 p-2.5 rounded-md border border-steel-border/50 transition-all duration-300 ${
                    task.done ? "opacity-40 scale-[0.98]" : "hover:border-muted-foreground/20"
                  }`}
                >
                  <button
                    onClick={() => toggleTask(task.id)}
                    className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer transition-all duration-300 ${
                      task.done
                        ? "bg-success/20 border-success text-success scale-110"
                        : "border-muted-foreground/30 hover:border-muted-foreground hover:scale-105"
                    }`}
                  >
                    {task.done && <Check className="w-2.5 h-2.5" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs text-foreground/90 leading-relaxed transition-all duration-300 ${task.done ? "line-through" : ""}`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${PRIORITY_STYLES[task.priority]}`}>
                        {task.priority}
                      </span>
                      <span className="text-[10px] text-muted-foreground">{task.estimate}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Queue */}
          <div className="bg-background/50 border border-steel-border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">AI Queue</h3>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium">
                {QUEUE_ITEMS.length} items held
              </span>
            </div>
            <div className="space-y-2">
              {QUEUE_ITEMS.map((item) => (
                <div key={item.id} className="flex items-start gap-2.5 p-2.5 rounded-md border border-steel-border/50 hover:border-muted-foreground/20 transition-colors">
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center shrink-0">
                    <span className="text-[9px] font-medium text-muted-foreground">{item.sender}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-foreground/80 truncate">{item.message}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${PRIORITY_STYLES[item.priority]}`}>
                        {item.priority}
                      </span>
                      <span className="text-[10px] text-success/70 flex items-center gap-0.5">
                        <Check className="w-2.5 h-2.5" /> Held by Orion AI
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => openWindow("ai-inbox", "AI Inbox")}
              className="w-full mt-3 flex items-center justify-center gap-1.5 py-2 rounded-md border border-steel-border/50 text-xs text-muted-foreground hover:text-foreground hover:border-muted-foreground/30 hover:bg-muted/20 transition-all cursor-pointer"
            >
              Review Queue <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Generate EOD Digest */}
        <button
          onClick={() => openWindow("digest", "Digest")}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-primary text-primary-foreground font-medium text-sm tracking-wide hover:bg-primary/90 hover:shadow-[0_0_16px_hsl(var(--primary)/0.25)] transition-all cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          Generate EOD Digest
        </button>
      </div>
    </>
  );
};

export default FocusDashboard;
