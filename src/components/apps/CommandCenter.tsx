import { useState, useEffect, useCallback } from "react";
import { MessageSquare, AlertTriangle, FileText, X, Clock, Users, TrendingUp, Send, Timer, CalendarPlus, Megaphone, ChevronDown, Sparkles, Check, Mail } from "lucide-react";
import { useWindows } from "@/contexts/WindowContext";
import { useUser } from "@/contexts/UserContext";
import { supabase } from "@/integrations/supabase/client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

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

const DEMO_TEAM: TeamMember[] = [
  { id: "m1", name: "Sarah K.", role: "Engineer", avatar: "S", avatarColor: "bg-success/20 text-success", focusPercent: 82, status: "deep-focus", focusTime: "2h 14m", queueItems: 3 },
  { id: "m2", name: "Marcus T.", role: "Analyst", avatar: "M", avatarColor: "bg-warning/20 text-warning", focusPercent: 51, status: "available", focusTime: "0h 45m", queueItems: 1 },
  { id: "m3", name: "Priya R.", role: "Designer", avatar: "P", avatarColor: "bg-destructive/20 text-destructive", focusPercent: 31, status: "fragmented", focusTime: "0h 12m", queueItems: 0 },
  { id: "m4", name: "Devon W.", role: "Engineer", avatar: "D", avatarColor: "bg-success/20 text-success", focusPercent: 79, status: "deep-focus", focusTime: "1h 33m", queueItems: 5 },
];

const AVATAR_COLORS = ["bg-success/20 text-success", "bg-warning/20 text-warning", "bg-destructive/20 text-destructive", "bg-primary/20 text-primary", "bg-secondary/20 text-secondary"];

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
    return { icon: "⏸", action: "Queue It", text: `${member.name} has been in deep focus for ${member.focusTime}. This can wait.`, type: "queue" as const };
  }
  return { icon: "✓", action: "Send Now", text: `${member.name} is available`, type: "send" as const };
};

const InterruptModal = ({ member, onClose, onSend }: { member: TeamMember; onClose: () => void; onSend: (msg: string) => void }) => {
  const [message, setMessage] = useState("");
  const rec = getAIRecommendation(member);
  const statusCfg = STATUS_CONFIG[member.status];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md bg-card border border-steel-border rounded-lg shadow-2xl animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-steel-border">
          <h3 className="text-sm font-display font-semibold text-foreground">Orion AI — Interrupt Check</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold ${member.avatarColor}`}>{member.avatar}</div>
            <div>
              <p className="text-sm font-medium text-foreground">{member.name}</p>
              <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium ${statusCfg.className}`}>
                {statusCfg.pulse && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />}
                {statusCfg.label}
              </span>
            </div>
          </div>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type your message..."
            className="w-full h-20 px-3 py-2 rounded-md border border-steel-border bg-background text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-primary/50" />
          <div className="rounded-md border border-secondary/30 bg-secondary/5 p-3">
            <p className="text-[10px] text-secondary/70 font-medium uppercase tracking-wider mb-1.5">AI Recommendation</p>
            <p className="text-xs text-foreground/90"><span className="font-medium">{rec.icon} Recommend: {rec.action}</span> — {rec.text}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { if (message.trim()) { onSend(message); onClose(); } }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-md bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors cursor-pointer">
              <Send className="w-3 h-3" /> Send Now
            </button>
            <button onClick={onClose}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-md bg-secondary/15 text-secondary text-xs font-medium hover:bg-secondary/25 transition-colors cursor-pointer">
              <Timer className="w-3 h-3" /> Queue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Recent Comms Data ─── */
const RECENT_COMMS = [
  { text: "Sprint standup moved to 10:30 AM", to: "All Engineers", time: "1h ago", reads: "8 read", type: "message" as const },
  { text: "Auth refactor deadline is Friday EOD", to: "Sarah K.", time: "2h ago", reads: "read ✓", type: "message" as const },
  { text: "Q3 review Friday 3PM", to: "All", time: "3h ago", reads: "6 accepted, 1 pending (Priya)", type: "invite" as const },
  { text: "New deployment checklist in Notion", to: "All Engineers", time: "yesterday", reads: "6 read", type: "announcement" as const },
  { text: "Design review Monday 11AM", to: "Priya R., Devon W.", time: "yesterday", reads: "2 accepted", type: "invite" as const },
];

const CommandCenter = () => {
  const { openWindow } = useWindows();
  const { user } = useUser();
  const isDemo = user?.isDemo;
  const [modalMember, setModalMember] = useState<TeamMember | null>(null);
  const [team, setTeam] = useState<TeamMember[]>(isDemo ? DEMO_TEAM : []);
  const [loading, setLoading] = useState(!isDemo);

  // Team Comms state
  const [msgRecipient, setMsgRecipient] = useState("all");
  const [msgText, setMsgText] = useState("");
  const [msgPriority, setMsgPriority] = useState("P2");
  const [showFocusWarning, setShowFocusWarning] = useState(false);

  const [meetingTitle, setMeetingTitle] = useState("");
  const [meetingAttendees, setMeetingAttendees] = useState<string[]>([]);
  const [announcementText, setAnnouncementText] = useState("");

  // Show AI warning when recipient is in deep focus
  useEffect(() => {
    if (msgRecipient !== "all") {
      const member = team.find((m) => m.id === msgRecipient);
      setShowFocusWarning(!!member && member.status === "deep-focus" && msgText.length > 0);
    } else {
      setShowFocusWarning(false);
    }
  }, [msgRecipient, msgText, team]);

  const focusWarningMember = team.find((m) => m.id === msgRecipient);

  // Fetch real team data
  useEffect(() => {
    if (isDemo) return;
    const fetchTeam = async () => {
      const { data: profiles } = await supabase.from("profiles").select("*");
      if (!profiles) { setLoading(false); return; }

      const { data: sessions } = await supabase.from("focus_sessions").select("*").is("ended_at", null);
      const { data: inbox } = await supabase.from("inbox_messages").select("user_id, status").eq("status", "active");

      const members: TeamMember[] = (profiles as any[]).map((p, i) => {
        const activeSession = (sessions as any[])?.find(s => s.user_id === p.id);
        const queueItems = (inbox as any[])?.filter(m => m.user_id === p.id).length || 0;
        const hasDeepFocus = activeSession?.deep_focus;

        return {
          id: p.id,
          name: p.display_name,
          role: p.role,
          avatar: p.display_name.charAt(0),
          avatarColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
          focusPercent: hasDeepFocus ? 80 : queueItems > 0 ? 40 : 60,
          status: hasDeepFocus ? "deep-focus" as const : queueItems > 2 ? "fragmented" as const : "available" as const,
          focusTime: activeSession ? formatDuration(new Date(activeSession.started_at)) : "0h 0m",
          queueItems,
        };
      });
      setTeam(members);
      setLoading(false);
    };
    fetchTeam();
  }, [isDemo]);

  const handleSendMessage = useCallback(async (member: TeamMember, message: string) => {
    if (isDemo) return;
    await supabase.from("inbox_messages").insert({
      user_id: member.id,
      sender: user?.name || "Unknown",
      avatar_label: (user?.name || "?").charAt(0),
      message,
      priority: "P1",
      ai_summary: `Message from ${user?.name}`,
    } as any);
  }, [isDemo, user]);

  const toggleAttendee = (id: string) => {
    setMeetingAttendees((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  const avgFocus = team.length > 0 ? Math.round(team.reduce((a, m) => a + m.focusPercent, 0) / team.length) : 0;
  const deepFocusCount = team.filter(m => m.status === "deep-focus").length;

  if (loading) {
    return <div className="flex items-center justify-center py-12"><div className="text-muted-foreground text-sm animate-pulse">Loading team data...</div></div>;
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-5 pb-4 p-4">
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

        {/* Stats */}
        <div className="rounded-lg border-l-2 border-l-primary border border-steel-border bg-background/50 p-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Team Focus Score</p>
              <p className="text-xl font-display font-bold text-foreground">{avgFocus}%</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Team Members</p>
              <p className="text-xl font-display font-bold text-foreground">{team.length}</p>
            </div>
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Active Sessions</p>
              <p className="text-xl font-display font-bold text-foreground">{deepFocusCount}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">In deep focus now</p>
            </div>
          </div>
        </div>

        {/* Team Roster */}
        {team.length === 0 ? (
          <div className="text-center py-8 bg-background/50 border border-steel-border rounded-lg">
            <Users className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-xs text-muted-foreground">No team members found</p>
          </div>
        ) : (
          <div className="bg-background/50 border border-steel-border rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-steel-border flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-muted-foreground" />
              <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">Team Roster</h3>
            </div>
            <div className="divide-y divide-steel-border/50">
              {team.map((member) => {
                const statusCfg = STATUS_CONFIG[member.status];
                return (
                  <div key={member.id} className="px-4 py-3 flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${member.avatarColor}`}>{member.avatar}</div>
                    <div className="w-24 shrink-0">
                      <p className="text-xs font-medium text-foreground">{member.name}</p>
                      <p className="text-[10px] text-muted-foreground">{member.role}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div className={`h-full rounded-full bg-gradient-to-r ${getFocusBarColor(member.focusPercent)} transition-all duration-700`} style={{ width: `${member.focusPercent}%` }} />
                        </div>
                        <span className="text-[10px] font-mono text-muted-foreground w-8 text-right">{member.focusPercent}%</span>
                      </div>
                    </div>
                    <span className={`inline-flex items-center gap-1 text-[9px] px-2 py-0.5 rounded-full font-medium shrink-0 ${statusCfg.className}`}>
                      {statusCfg.pulse && <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />}
                      {statusCfg.icon && <AlertTriangle className="w-2.5 h-2.5" />}
                      {statusCfg.label}
                    </span>
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground shrink-0 w-14"><Clock className="w-3 h-3" />{member.focusTime}</div>
                    <span className="text-[10px] text-muted-foreground shrink-0 w-14 text-center">{member.queueItems} item{member.queueItems !== 1 ? "s" : ""}</span>
                    <button onClick={() => setModalMember(member)}
                      className="p-1.5 rounded-md border border-steel-border/50 text-muted-foreground hover:text-foreground hover:border-muted-foreground/40 transition-colors cursor-pointer shrink-0">
                      <MessageSquare className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════ */}
        {/* TEAM COMMS SECTION                 */}
        {/* ═══════════════════════════════════ */}

        {/* Message Your Team */}
        <div className="bg-background/50 border border-steel-border rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-steel-border flex items-center gap-2">
            <Send className="w-3.5 h-3.5 text-muted-foreground" />
            <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">Message Your Team</h3>
          </div>
          <div className="p-4 space-y-3">
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-[9px] text-muted-foreground font-medium uppercase tracking-wider block mb-1">To</label>
                <select
                  value={msgRecipient}
                  onChange={(e) => setMsgRecipient(e.target.value)}
                  className="w-full h-8 rounded-md border border-border bg-muted/30 text-xs px-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 cursor-pointer"
                >
                  <option value="all">All Engineers</option>
                  {team.map((m) => (
                    <option key={m.id} value={m.id}>{m.name} — {m.role}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[9px] text-muted-foreground font-medium uppercase tracking-wider block mb-1">Priority</label>
                <div className="flex gap-1">
                  {["P0", "P1", "P2"].map((p) => (
                    <button
                      key={p}
                      onClick={() => setMsgPriority(p)}
                      className={`text-[10px] px-2.5 py-1.5 rounded font-semibold cursor-pointer transition-colors ${
                        msgPriority === p
                          ? p === "P0" ? "bg-destructive/20 text-destructive"
                            : p === "P1" ? "bg-warning/20 text-warning"
                            : "bg-muted text-foreground"
                          : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="text-[9px] text-muted-foreground font-medium uppercase tracking-wider block mb-1">Message</label>
              <textarea
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder="Type your message to the team..."
                className="w-full h-16 px-3 py-2 rounded-md border border-border bg-muted/30 text-xs text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-primary/50"
              />
            </div>

            {/* AI Focus Warning */}
            {showFocusWarning && focusWarningMember && (
              <div className="rounded-lg border border-warning/30 bg-warning/5 p-3">
                <div className="flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-warning mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-[10px] text-warning font-medium mb-1">⚠️ {focusWarningMember.name} has been in deep focus for {focusWarningMember.focusTime}. This is a {msgPriority} message.</p>
                    <p className="text-[10px] text-warning/70">Orion recommends: Schedule for 2:30 PM</p>
                    <div className="flex gap-2 mt-2">
                      <button className="text-[9px] px-2.5 py-1 rounded bg-warning/15 text-warning font-medium cursor-pointer hover:bg-warning/25">Send Anyway</button>
                      <button className="text-[9px] px-2.5 py-1 rounded bg-primary/15 text-primary font-medium cursor-pointer hover:bg-primary/25">Schedule 2:30 PM</button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button size="sm" className="flex-1 h-8 text-[10px] gap-1.5">
                <Send className="w-3 h-3" /> Send Now
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-[10px] gap-1.5">
                <Clock className="w-3 h-3" /> Schedule for Later
              </Button>
            </div>
          </div>
        </div>

        {/* Schedule Team Meeting */}
        <div className="bg-background/50 border border-steel-border rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-steel-border flex items-center gap-2">
            <CalendarPlus className="w-3.5 h-3.5 text-muted-foreground" />
            <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">Schedule Team Meeting</h3>
          </div>
          <div className="p-4 space-y-3">
            <div>
              <label className="text-[9px] text-muted-foreground font-medium uppercase tracking-wider block mb-1">Title</label>
              <Input
                placeholder="Meeting title..."
                value={meetingTitle}
                onChange={(e) => setMeetingTitle(e.target.value)}
                className="h-8 text-xs bg-muted/30 border-border"
              />
            </div>

            <div>
              <label className="text-[9px] text-muted-foreground font-medium uppercase tracking-wider block mb-1.5">Attendees</label>
              <div className="space-y-1.5">
                {team.map((m) => {
                  const statusCfg = STATUS_CONFIG[m.status];
                  const checked = meetingAttendees.includes(m.id);
                  return (
                    <label
                      key={m.id}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-md border cursor-pointer transition-colors ${
                        checked ? "border-primary/30 bg-primary/5" : "border-border bg-muted/10 hover:bg-muted/20"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAttendee(m.id)}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${checked ? "bg-primary border-primary" : "border-muted-foreground/40"}`}>
                        {checked && <Check className="w-2.5 h-2.5 text-primary-foreground" />}
                      </div>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold shrink-0 ${m.avatarColor}`}>{m.avatar}</div>
                      <span className="text-xs font-medium flex-1">{m.name}</span>
                      <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-medium ${statusCfg.className}`}>
                        {statusCfg.pulse && <span className="inline-block w-1 h-1 rounded-full bg-current mr-0.5 animate-pulse" />}
                        {statusCfg.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-[9px] text-muted-foreground font-medium uppercase tracking-wider block mb-1">Time</label>
              <div className="rounded-md border border-border bg-muted/10 p-2.5">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Sparkles className="w-2.5 h-2.5 text-primary" />
                  <span className="text-[9px] text-primary font-medium">Smart suggestion based on attendee availability</span>
                </div>
                <div className="flex gap-1.5">
                  {["Today 3PM", "Tomorrow 10AM", "Thu 2PM"].map((t) => (
                    <button key={t} className="text-[10px] px-2.5 py-1 rounded bg-muted/40 text-foreground/80 hover:bg-muted/60 cursor-pointer transition-colors font-medium">{t}</button>
                  ))}
                </div>
              </div>
            </div>

            <Button size="sm" className="w-full h-8 text-[10px] gap-1.5">
              <Send className="w-3 h-3" /> Send Invites to All
            </Button>
          </div>
        </div>

        {/* Team Announcements */}
        <div className="bg-background/50 border border-steel-border rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-steel-border flex items-center gap-2">
            <Megaphone className="w-3.5 h-3.5 text-muted-foreground" />
            <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">Team Announcements</h3>
          </div>
          <div className="p-4 space-y-3">
            <textarea
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              placeholder="Write an announcement for #announcements channel..."
              className="w-full h-24 px-3 py-2 rounded-md border border-border bg-muted/30 text-xs text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-primary/50"
            />
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-muted-foreground">Posts to #announcements in Orion Messages</span>
              <Button size="sm" className="h-7 text-[10px] gap-1.5">
                <Megaphone className="w-3 h-3" /> Post Announcement
              </Button>
            </div>
          </div>
        </div>

        {/* Recent Team Comms */}
        <div className="bg-background/50 border border-steel-border rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-steel-border flex items-center gap-2">
            <Mail className="w-3.5 h-3.5 text-muted-foreground" />
            <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">Recent Team Comms</h3>
          </div>
          <div className="divide-y divide-steel-border/50">
            {RECENT_COMMS.map((comm, i) => (
              <div key={i} className="px-4 py-2.5 flex items-start gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                  comm.type === "message" ? "bg-accent/15 text-accent"
                    : comm.type === "invite" ? "bg-primary/15 text-primary"
                    : "bg-warning/15 text-warning"
                }`}>
                  {comm.type === "message" ? <MessageSquare className="w-3 h-3" />
                    : comm.type === "invite" ? <CalendarPlus className="w-3 h-3" />
                    : <Megaphone className="w-3 h-3" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-foreground font-medium leading-relaxed">"{comm.text}"</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[9px] text-muted-foreground">→ {comm.to}</span>
                    <span className="text-[9px] text-muted-foreground">· {comm.time}</span>
                    <span className="text-[9px] text-success/80 font-medium">{comm.reads}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Generate Report button */}
        <button onClick={() => openWindow("digest", "Digest")}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-primary text-primary-foreground font-medium text-sm tracking-wide hover:bg-primary/90 transition-colors cursor-pointer">
          <FileText className="w-4 h-4" /> Generate Team Report
        </button>

        {modalMember && <InterruptModal member={modalMember} onClose={() => setModalMember(null)} onSend={(msg) => handleSendMessage(modalMember, msg)} />}
      </div>
    </ScrollArea>
  );
};

function formatDuration(start: Date): string {
  const diff = Date.now() - start.getTime();
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  return `${hours}h ${mins}m`;
}

export default CommandCenter;
