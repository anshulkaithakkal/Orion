import { useState, useCallback } from "react";
import {
  MessageSquare,
  AlertTriangle,
  FileText,
  X,
  Clock,
  Users,
  TrendingUp,
  Send,
  Timer,
} from "lucide-react";
import { useWindows } from "@/contexts/WindowContext";

// --- Types ---
interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  avatarColor: string;
  focusPercent: number;
  status: "deep-focus" | "available" | "fragmented";
  focusTime: string;
  queueItems: number;
}

const TEAM: TeamMember[] = [
  { id: "m1", name: "Sarah K.", role: "Engineer", avatar: "S", avatarColor: "bg-success/20 text-success", focusPercent: 82, status: "deep-focus", focusTime: "2h 14m", queueItems: 3 },
  { id: "m2", name: "Marcus T.", role: "Analyst", avatar: "M", avatarColor: "bg-warning/20 text-warning", focusPercent: 51, status: "available", focusTime: "0h 45m", queueItems: 1 },
  { id: "m3", name: "Priya R.", role: "Designer", avatar: "P", avatarColor: "bg-destructive/20 text-destructive", focusPercent: 31, status: "fragmented", focusTime: "0h 12m", queueItems: 0 },
  { id: "m4", name: "Devon W.", role: "Engineer", avatar: "D", avatarColor: "bg-success/20 text-success", focusPercent: 79, status: "deep-focus", focusTime: "1h 33m", queueItems: 5 },
];

const STATUS_CONFIG: Record<string, { label: string; className: string; pulse: boolean; icon?: boolean }> = {
  "deep-focus": { label: "Deep Focus", className: "bg-success/15 text-success", pulse: true },
  available: { label: "Available", className: "bg-warning/15 text-warning", pulse: false },
  fragmented: { label: "Fragmented", className: "bg-destructive/15 text-destructive", pulse: false, icon: true },
};

const getFocusBarColor = (percent: number) => {
  if (percent >= 70) return "from-success/80 to-success";
  if (percent >= 40) return "from-warning/80 to-warning";
  return "from-destructive/80 to-destructive";
};

const getAIRecommendation = (member: TeamMember) => {
  if (member.status === "deep-focus") {
    return {
      icon: "⏸",
      action: "Queue It",
      text: `${member.name} has been in deep focus for ${member.focusTime}. This can wait.`,
      type: "queue" as const,
    };
  }
  return {
    icon: "✓",
    action: "Send Now",
    text: `${member.name} is available`,
    type: "send" as const,
  };
};

// --- Smart Interrupt Modal ---
const InterruptModal = ({
  member,
  onClose,
}: {
  member: TeamMember;
  onClose: () => void;
}) => {
  const [message, setMessage] = useState("");
  const rec = getAIRecommendation(member);
  const statusCfg = STATUS_CONFIG[member.status];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-md bg-card border border-steel-border rounded-lg shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-steel-border">
          <div>
            <h3 className="text-sm font-display font-semibold text-foreground">Orion AI — Interrupt Check</h3>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Recipient info */}
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold ${member.avatarColor}`}>
              {member.avatar}
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{member.name}</p>
              <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium ${statusCfg.className}`}>
                {statusCfg.pulse && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />}
                {statusCfg.label}
              </span>
            </div>
          </div>

          {/* Message composer */}
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message..."
            className="w-full h-20 px-3 py-2 rounded-md border border-steel-border bg-background text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-primary/50"
          />

          {/* AI Recommendation */}
          <div className="rounded-md border border-secondary/30 bg-secondary/5 p-3">
            <p className="text-[10px] text-secondary/70 font-medium uppercase tracking-wider mb-1.5">AI Recommendation</p>
            <p className="text-xs text-foreground/90">
              <span className="font-medium">{rec.icon} Recommend: {rec.action}</span> — {rec.text}
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-md bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors cursor-pointer">
              <Send className="w-3 h-3" />
              Send Now
            </button>
            <button className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-md bg-secondary/15 text-secondary text-xs font-medium hover:bg-secondary/25 transition-colors cursor-pointer">
              <Timer className="w-3 h-3" />
              Queue Until 2:30 PM
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main Component ---
const CommandCenter = () => {
  const { openWindow } = useWindows();
  const [modalMember, setModalMember] = useState<TeamMember | null>(null);

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="space-y-5 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-display font-bold text-foreground">Command Center</h2>
          <p className="text-[11px] text-muted-foreground">Team Focus Intelligence</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">{dateStr}</p>
          <p className="text-sm font-mono text-foreground/70">{timeStr}</p>
        </div>
      </div>

      {/* Team Focus Summary */}
      <div className="rounded-lg border-l-2 border-l-primary border border-steel-border bg-background/50 p-4">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Team Focus Score</p>
            <p className="text-xl font-display font-bold text-foreground">61%</p>
            <p className="text-[10px] text-success flex items-center gap-1 mt-0.5">
              <TrendingUp className="w-3 h-3" /> ↑ 7% from yesterday
            </p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Total Deep Work</p>
            <p className="text-xl font-display font-bold text-foreground">7.4h</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Today</p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Active Sessions</p>
            <p className="text-xl font-display font-bold text-foreground">2</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">In deep focus now</p>
          </div>
        </div>
      </div>

      {/* Team Roster */}
      <div className="bg-background/50 border border-steel-border rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-steel-border flex items-center gap-2">
          <Users className="w-3.5 h-3.5 text-muted-foreground" />
          <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">Team Roster</h3>
        </div>

        <div className="divide-y divide-steel-border/50">
          {TEAM.map((member) => {
            const statusCfg = STATUS_CONFIG[member.status];
            return (
              <div key={member.id} className="px-4 py-3 flex items-center gap-3">
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${member.avatarColor}`}>
                  {member.avatar}
                </div>

                {/* Name + Role */}
                <div className="w-24 shrink-0">
                  <p className="text-xs font-medium text-foreground">{member.name}</p>
                  <p className="text-[10px] text-muted-foreground">{member.role}</p>
                </div>

                {/* Focus Bar */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${getFocusBarColor(member.focusPercent)} transition-all duration-700`}
                        style={{ width: `${member.focusPercent}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-muted-foreground w-8 text-right">{member.focusPercent}%</span>
                  </div>
                </div>

                {/* Status Badge */}
                <span className={`inline-flex items-center gap-1 text-[9px] px-2 py-0.5 rounded-full font-medium shrink-0 ${statusCfg.className}`}>
                  {statusCfg.pulse && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />}
                  {statusCfg.icon && <AlertTriangle className="w-2.5 h-2.5" />}
                  {statusCfg.label}
                </span>

                {/* Focus Time */}
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground shrink-0 w-14">
                  <Clock className="w-3 h-3" />
                  {member.focusTime}
                </div>

                {/* Queue */}
                <span className="text-[10px] text-muted-foreground shrink-0 w-14 text-center">
                  {member.queueItems} item{member.queueItems !== 1 ? "s" : ""}
                </span>

                {/* Message Button */}
                <button
                  onClick={() => setModalMember(member)}
                  className="p-1.5 rounded-md border border-steel-border/50 text-muted-foreground hover:text-foreground hover:border-muted-foreground/40 transition-colors cursor-pointer shrink-0"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Generate Team Report */}
      <button
        onClick={() => openWindow("digest", "Digest")}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-primary text-primary-foreground font-medium text-sm tracking-wide hover:bg-primary/90 transition-colors cursor-pointer"
      >
        <FileText className="w-4 h-4" />
        Generate Team Report
      </button>

      {/* Interrupt Modal */}
      {modalMember && (
        <InterruptModal member={modalMember} onClose={() => setModalMember(null)} />
      )}
    </div>
  );
};

export default CommandCenter;
