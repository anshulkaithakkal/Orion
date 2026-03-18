import { useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles, Check, X as XIcon, Clock, Users, Video, Send, CalendarPlus } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/* ─── Types & Data ─── */
type EventColor = "focus" | "meeting" | "review" | "ai";

interface CalEvent {
  id: string;
  time: string;
  endTime?: string;
  title: string;
  color: EventColor;
  duration: string;
  organizer?: string;
  attendees?: number;
  aiNote?: string;
  aiAction?: string;
  actions?: { label: string; primary?: boolean }[];
  continued?: boolean;
  focusMuted?: string;
  focusHandled?: string;
}

const EVENTS: CalEvent[] = [
  {
    id: "focus-1", time: "8:00 AM", endTime: "10:00 AM", title: "Focus Block", color: "focus",
    duration: "2h", focusMuted: "Orion muted all notifications", focusHandled: "6 signals handled automatically",
  },
  {
    id: "standup", time: "10:30 AM", title: "Sprint Standup", color: "meeting",
    duration: "15 min", organizer: "Alex Chen", attendees: 8,
    aiNote: "Orion AI prepared your standup ✓",
    actions: [{ label: "Join Now", primary: true }, { label: "View Standup Notes" }],
  },
  {
    id: "focus-2", time: "10:45 AM", endTime: "2:00 PM", title: "Focus Block", color: "focus",
    duration: "3h 15min", continued: true,
  },
  {
    id: "1on1", time: "2:00 PM", title: "1:1 with Alex", color: "meeting",
    duration: "30 min", organizer: "Alex Chen",
    aiNote: "Orion AI: prep notes ready",
    aiAction: "Sent by Alex via Orion Messages",
    actions: [{ label: "Join", primary: true }, { label: "Message Alex" }, { label: "View Notes" }],
  },
  {
    id: "focus-3", time: "2:30 PM", endTime: "4:00 PM", title: "Focus Block", color: "focus",
    duration: "1h 30min", continued: true,
  },
  {
    id: "pr-review", time: "4:00 PM", title: "PR Review Block", color: "review",
    duration: "30 min",
    aiNote: "PR #247 — Devon waiting",
    aiAction: "Auto-scheduled by Orion AI",
    actions: [{ label: "Start Review", primary: true }],
  },
  {
    id: "focus-4", time: "4:30 PM", endTime: "6:00 PM", title: "Focus Block", color: "focus",
    duration: "1h 30min", continued: true,
  },
];

interface Invite {
  id: string;
  from: string;
  fromRole: string;
  title: string;
  when: string;
  duration: string;
  attendees: number;
  aiRec: string;
  conflict: boolean;
  altTime?: string;
}

const INVITES: Invite[] = [
  {
    id: "inv-1", from: "Alex Chen", fromRole: "Team Lead",
    title: "Sprint Retrospective", when: "Friday 3PM", duration: "1 hour",
    attendees: 8, aiRec: "No conflict — recommend accept", conflict: false,
  },
  {
    id: "inv-2", from: "Marcus T.", fromRole: "Analyst",
    title: "Q3 Data Review", when: "Thursday 11AM", duration: "30 min",
    attendees: 3, aiRec: "Conflicts with focus block — recommend proposing Thursday 2PM instead",
    conflict: true, altTime: "2PM",
  },
];

const AI_ACTIONS = [
  "Declined all-hands — conflicts with focus block. Recording requested.",
  "Added focus blocks 8-10AM and 10:45AM-2PM based on your peak productivity pattern",
  "Moved PR review to 4PM — Devon has been waiting, your focus block ends at 4",
  "Prepared 1:1 notes for Alex meeting — pulled from Jira sprint data",
];

const COLOR_MAP: Record<EventColor, string> = {
  focus: "bg-accent/15 border-accent/25",
  meeting: "bg-primary/10 border-primary/25",
  review: "bg-warning/10 border-warning/25",
  ai: "bg-success/10 border-success/25",
};
const DOT_MAP: Record<EventColor, string> = {
  focus: "bg-accent",
  meeting: "bg-primary",
  review: "bg-warning",
  ai: "bg-success",
};

const DURATIONS = ["15 min", "30 min", "1 hr"];

/* ════════════════════════════════════════ */
const OrionCalendar = () => {
  const [dayOffset, setDayOffset] = useState(0);
  const [selectedDuration, setSelectedDuration] = useState("30 min");
  const [meetingTitle, setMeetingTitle] = useState("");
  const [invitees, setInvitees] = useState("");

  const today = new Date();
  today.setDate(today.getDate() + dayOffset);
  const dayLabel = today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <div className="flex h-full w-full overflow-hidden text-foreground">
      {/* ── LEFT: Day Timeline ── */}
      <div className="flex-1 flex flex-col min-w-0 border-r border-border">
        {/* Header */}
        <div className="h-12 border-b border-border flex items-center justify-between px-4 shrink-0 bg-card/30">
          <div className="flex items-center gap-3">
            <button onClick={() => setDayOffset((d) => d - 1)} className="p-1 rounded hover:bg-muted/40 transition-colors cursor-pointer">
              <ChevronLeft className="w-4 h-4 text-muted-foreground" />
            </button>
            <button onClick={() => setDayOffset(0)} className="text-[10px] px-2 py-0.5 rounded bg-muted/30 text-muted-foreground hover:bg-muted/50 cursor-pointer font-medium">Today</button>
            <button onClick={() => setDayOffset((d) => d + 1)} className="p-1 rounded hover:bg-muted/40 transition-colors cursor-pointer">
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
          <span className="text-sm font-medium">{dayLabel}</span>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-success" />
            <span className="text-[10px] text-success font-medium">Focus Protected: 5.5h today ✓</span>
          </div>
        </div>

        {/* Timeline */}
        <ScrollArea className="flex-1">
          <div className="px-4 py-3 space-y-1">
            {EVENTS.map((ev) => (
              <div key={ev.id} className="flex gap-3">
                {/* Time gutter */}
                <div className="w-[72px] shrink-0 text-right pt-2">
                  <span className="text-[10px] text-muted-foreground font-mono">{ev.time}</span>
                </div>

                {/* Event card */}
                <div className="flex-1 mb-1">
                  <div className="h-px bg-border mb-1" />
                  <div className={`rounded-lg border px-3 py-2.5 ${COLOR_MAP[ev.color]}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`w-2 h-2 rounded-full ${DOT_MAP[ev.color]}`} />
                      <span className="text-xs font-semibold">{ev.title}</span>
                      {ev.continued && <span className="text-[8px] text-muted-foreground italic">continues</span>}
                      <span className="text-[9px] text-muted-foreground ml-auto">{ev.duration}</span>
                    </div>

                    {ev.organizer && (
                      <p className="text-[10px] text-muted-foreground">Organizer: {ev.organizer}{ev.attendees ? ` · ${ev.attendees} attendees` : ""}</p>
                    )}
                    {ev.focusMuted && (
                      <p className="text-[10px] text-accent/80 mt-1">"{ev.focusMuted}"</p>
                    )}
                    {ev.focusHandled && (
                      <p className="text-[10px] text-accent/80">"{ev.focusHandled}"</p>
                    )}
                    {ev.aiAction && (
                      <p className="text-[10px] text-muted-foreground mt-1 italic">"{ev.aiAction}"</p>
                    )}
                    {ev.aiNote && (
                      <div className="flex items-center gap-1 mt-1.5">
                        <Sparkles className="w-2.5 h-2.5 text-primary" />
                        <span className="text-[10px] text-primary/80">{ev.aiNote}</span>
                      </div>
                    )}
                    {ev.actions && (
                      <div className="flex gap-1.5 mt-2">
                        {ev.actions.map((a) => (
                          <button
                            key={a.label}
                            className={`text-[9px] px-2 py-0.5 rounded font-medium cursor-pointer transition-colors ${
                              a.primary
                                ? "bg-primary/20 text-primary hover:bg-primary/30"
                                : "bg-muted/40 text-muted-foreground hover:bg-muted/60"
                            }`}
                          >
                            {a.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* ── RIGHT: Smart Panels ── */}
      <div className="w-[280px] shrink-0 flex flex-col bg-card/30">
        <ScrollArea className="flex-1">
          <div className="p-3 space-y-4">

            {/* Panel 1: Incoming Invites */}
            <section>
              <h3 className="text-[9px] font-semibold tracking-widest text-muted-foreground uppercase mb-2">Incoming Invites</h3>
              <div className="space-y-2.5">
                {INVITES.map((inv) => (
                  <div key={inv.id} className="rounded-lg border border-border p-3 bg-muted/10">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <CalendarPlus className="w-3 h-3 text-muted-foreground" />
                      <span className="text-[10px] text-muted-foreground">From: <span className="text-foreground font-medium">{inv.from}</span> ({inv.fromRole})</span>
                    </div>
                    <p className="text-xs font-semibold mb-0.5">{inv.title}</p>
                    <p className="text-[10px] text-muted-foreground">{inv.when} — {inv.duration} · {inv.attendees} attendees</p>

                    <div className="flex items-start gap-1.5 mt-2 p-2 rounded bg-primary/5 border border-primary/10">
                      <Sparkles className="w-2.5 h-2.5 text-primary mt-0.5 shrink-0" />
                      <span className="text-[9px] text-primary/80 leading-relaxed">{inv.aiRec}</span>
                    </div>

                    <div className="flex gap-1.5 mt-2">
                      {!inv.conflict ? (
                        <>
                          <button className="text-[9px] px-2 py-0.5 rounded bg-success/15 text-success font-medium cursor-pointer hover:bg-success/25 flex items-center gap-1"><Check className="w-2.5 h-2.5" /> Accept</button>
                          <button className="text-[9px] px-2 py-0.5 rounded bg-destructive/15 text-destructive font-medium cursor-pointer hover:bg-destructive/25 flex items-center gap-1"><XIcon className="w-2.5 h-2.5" /> Decline</button>
                          <button className="text-[9px] px-2 py-0.5 rounded bg-muted text-muted-foreground font-medium cursor-pointer hover:bg-muted/80">Propose Time</button>
                        </>
                      ) : (
                        <>
                          <button className="text-[9px] px-2 py-0.5 rounded bg-warning/15 text-warning font-medium cursor-pointer hover:bg-warning/25">Accept Anyway</button>
                          <button className="text-[9px] px-2 py-0.5 rounded bg-primary/15 text-primary font-medium cursor-pointer hover:bg-primary/25">Propose {inv.altTime}</button>
                          <button className="text-[9px] px-2 py-0.5 rounded bg-destructive/15 text-destructive font-medium cursor-pointer hover:bg-destructive/25">Decline</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Panel 2: AI Calendar Intelligence */}
            <section>
              <h3 className="text-[9px] font-semibold tracking-widest text-muted-foreground uppercase mb-2">Orion AI Calendar Intelligence</h3>
              <div className="space-y-2">
                {AI_ACTIONS.map((action, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <span className="text-success text-[10px] mt-0.5 shrink-0">✓</span>
                    <p className="text-[10px] text-foreground/80 leading-relaxed">{action}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Panel 3: Schedule a Meeting */}
            <section>
              <h3 className="text-[9px] font-semibold tracking-widest text-muted-foreground uppercase mb-2">Schedule a Meeting</h3>
              <div className="rounded-lg border border-border p-3 bg-muted/10 space-y-2.5">
                <Input
                  placeholder="Meeting title..."
                  value={meetingTitle}
                  onChange={(e) => setMeetingTitle(e.target.value)}
                  className="h-7 text-xs bg-muted/30 border-border"
                />
                <div>
                  <label className="text-[9px] text-muted-foreground font-medium block mb-1">With</label>
                  <Input
                    placeholder="@ add people from team"
                    value={invitees}
                    onChange={(e) => setInvitees(e.target.value)}
                    className="h-7 text-xs bg-muted/30 border-border"
                  />
                </div>
                <div>
                  <label className="text-[9px] text-muted-foreground font-medium block mb-1">Duration</label>
                  <div className="flex gap-1">
                    {DURATIONS.map((d) => (
                      <button
                        key={d}
                        onClick={() => setSelectedDuration(d)}
                        className={`text-[10px] px-2.5 py-1 rounded font-medium cursor-pointer transition-colors ${
                          selectedDuration === d
                            ? "bg-primary/20 text-primary"
                            : "bg-muted/40 text-muted-foreground hover:bg-muted/60"
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <Button size="sm" className="w-full h-7 text-[10px] gap-1.5 mt-1">
                  <Send className="w-3 h-3" /> Send Invite via Orion Messages
                </Button>
              </div>
            </section>

          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default OrionCalendar;
