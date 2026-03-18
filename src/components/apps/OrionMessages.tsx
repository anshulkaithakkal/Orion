import { useState } from "react";
import { Search, Hash, Calendar, Paperclip, Send, Clock, Users, Sparkles, ChevronRight, MessageSquare, X } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/* ─── Data ─── */
interface Contact {
  id: string; name: string; role: string; emoji: string;
  lastMsg: string; time: string; unread: boolean;
}
const CONTACTS: Contact[] = [
  { id: "alex", name: "Alex Chen", role: "Team Lead", emoji: "👁️", lastMsg: "Can we sync on sprint velocity?", time: "2m ago", unread: true },
  { id: "devon", name: "Devon W.", role: "Engineer", emoji: "💻", lastMsg: "PR #247 is ready for review", time: "15m ago", unread: true },
  { id: "priya", name: "Priya R.", role: "Designer", emoji: "🎨", lastMsg: "Figma mockups are ready!", time: "1h ago", unread: false },
  { id: "marcus", name: "Marcus T.", role: "Analyst", emoji: "📊", lastMsg: "Q3 report needs your input", time: "2h ago", unread: false },
];

interface Channel {
  id: string; name: string; members: number; unread: number; active?: boolean;
}
const CHANNELS: Channel[] = [
  { id: "engineering", name: "engineering", members: 8, unread: 4 },
  { id: "product", name: "product", members: 12, unread: 0 },
  { id: "incidents", name: "incidents", members: 8, unread: 0, active: true },
  { id: "general", name: "general", members: 24, unread: 12 },
  { id: "standup", name: "standup", members: 8, unread: 0 },
];

const MEETINGS = [
  { name: "Sprint Standup", time: "in 18 min" },
  { name: "1:1 with Alex", time: "2:00 PM" },
];

/* ─── DM Conversation with Alex ─── */
const ALEX_MESSAGES = [
  { id: 1, sender: "Alex Chen", isYou: false, time: "10:28 AM", text: "Hey Sarah, how's the auth refactor going? Need an update for the board deck by EOD.", aiIntercepted: true },
  { id: 2, sender: "Sarah (you)", isYou: true, time: "10:35 AM", text: "Hey Alex, auth refactor is ~80% complete. Core flows done, running final edge cases. Full update by 4 PM.", viaAI: true },
  { id: 3, sender: "Alex Chen", isYou: false, time: "10:36 AM", text: "Perfect thanks! Also — sprint velocity has been dropping. Can we sync this week?" },
  { id: 4, sender: "Alex Chen", isYou: false, time: "10:37 AM", text: "I was thinking Thursday 2PM? I'll send a calendar invite.", aiCalendar: true },
];

/* ─── #engineering channel ─── */
const ENG_MESSAGES = [
  { id: 1, sender: "Devon W.", time: "10:15 AM", text: "PR #247 is up and ready for review 👀\n@sarah can you take a look? Blocking my next ticket.", action: "Review PR #247" },
  { id: 2, sender: "Marcus T.", time: "10:22 AM", text: "Heads up — payment service latency spiking again. Looking into it." },
  { id: 3, sender: "Alex Chen", time: "10:25 AM", text: "@sarah @devon — what's the status on the auth refactor? Board wants update.", aiHandled: true },
  { id: 4, sender: "Priya R.", time: "10:45 AM", text: "Design handoff for onboarding flow is in Figma — link in Notion doc 🎨" },
  { id: 5, sender: "system", time: "10:41 AM", text: "Incident: Payment service P99 latency at 4200ms — threshold 2000ms", isIncident: true },
  { id: 6, sender: "Devon W.", time: "11:00 AM", text: "@sarah no rush but when you get a chance on that PR 🙏" },
];

/* ─── Thread Data ─── */
const THREAD_REPLIES: Record<number, { sender: string; time: string; text: string }[]> = {
  1: [
    { sender: "Sarah (you)", time: "10:20 AM", text: "Will take a look after standup!" },
    { sender: "Devon W.", time: "10:21 AM", text: "Sounds good 👍" },
  ],
};

type View = { type: "dm"; contactId: string } | { type: "channel"; channelId: string };

/* ════════════════════════════════════════ */
/*  COMPONENT                              */
/* ════════════════════════════════════════ */
const OrionMessages = () => {
  const [view, setView] = useState<View>({ type: "dm", contactId: "alex" });
  const [search, setSearch] = useState("");
  const [threadMsgId, setThreadMsgId] = useState<number | null>(null);

  const isDM = view.type === "dm";
  const activeContact = isDM ? CONTACTS.find((c) => c.id === view.contactId) : null;
  const activeChannel = !isDM ? CHANNELS.find((c) => c.id === (view as any).channelId) : null;

  return (
    <div className="flex h-full w-full overflow-hidden text-foreground">
      {/* ── LEFT SIDEBAR ── */}
      <div className="w-[240px] shrink-0 border-r border-border flex flex-col bg-card/50">
        <div className="p-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              placeholder="Search messages..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-8 text-xs bg-muted/40 border-border"
            />
          </div>
        </div>

        <ScrollArea className="flex-1">
          {/* DMs */}
          <div className="px-3 pt-2 pb-1">
            <span className="text-[9px] font-semibold tracking-widest text-muted-foreground uppercase">Direct Messages</span>
          </div>
          {CONTACTS.filter((c) => !search || c.name.toLowerCase().includes(search.toLowerCase())).map((c) => (
            <button
              key={c.id}
              onClick={() => { setView({ type: "dm", contactId: c.id }); setThreadMsgId(null); }}
              className={`w-full text-left px-3 py-2 flex items-start gap-2.5 hover:bg-muted/30 transition-colors cursor-pointer ${isDM && view.contactId === c.id ? "bg-muted/40" : ""}`}
            >
              <span className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-sm shrink-0">{c.emoji}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-medium truncate">{c.name}</span>
                  <span className="text-[8px] px-1 py-0.5 rounded bg-muted text-muted-foreground shrink-0">{c.role}</span>
                </div>
                <p className="text-[10px] text-muted-foreground truncate mt-0.5">{c.lastMsg}</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="text-[9px] text-muted-foreground">{c.time}</span>
                {c.unread && <span className="w-2 h-2 rounded-full bg-primary" />}
              </div>
            </button>
          ))}

          {/* Channels */}
          <div className="px-3 pt-4 pb-1">
            <span className="text-[9px] font-semibold tracking-widest text-muted-foreground uppercase">Team Channels</span>
          </div>
          {CHANNELS.map((ch) => (
            <button
              key={ch.id}
              onClick={() => { setView({ type: "channel", channelId: ch.id }); setThreadMsgId(null); }}
              className={`w-full text-left px-3 py-1.5 flex items-center gap-2 hover:bg-muted/30 transition-colors cursor-pointer ${!isDM && (view as any).channelId === ch.id ? "bg-muted/40" : ""}`}
            >
              <Hash className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span className="text-xs flex-1 truncate">{ch.name}</span>
              {ch.active && <span className="text-[8px] px-1 py-0.5 rounded bg-destructive/20 text-destructive font-semibold">ACTIVE</span>}
              {ch.unread > 0 && !ch.active && (
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-primary/20 text-primary font-semibold">{ch.unread}</span>
              )}
              <span className="text-[9px] text-muted-foreground">{ch.members}m</span>
            </button>
          ))}

          {/* Meetings */}
          <div className="px-3 pt-4 pb-1">
            <span className="text-[9px] font-semibold tracking-widest text-muted-foreground uppercase">Meeting Rooms</span>
          </div>
          {MEETINGS.map((m) => (
            <div key={m.name} className="px-3 py-1.5 flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="text-xs truncate block">{m.name}</span>
                <span className="text-[9px] text-muted-foreground">{m.time}</span>
              </div>
              <button className="text-[9px] px-2 py-0.5 rounded bg-primary/15 text-primary font-medium hover:bg-primary/25 transition-colors cursor-pointer">Join</button>
            </div>
          ))}
        </ScrollArea>
      </div>

      {/* ── CENTER: CONVERSATION ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="h-11 border-b border-border flex items-center justify-between px-4 shrink-0 bg-card/30">
          {isDM && activeContact ? (
            <div>
              <span className="text-sm font-medium">{activeContact.name}</span>
              <span className="text-[10px] text-muted-foreground ml-2">Last seen 2 minutes ago</span>
            </div>
          ) : activeChannel ? (
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">{activeChannel.name}</span>
              <span className="text-[10px] text-muted-foreground">— {activeChannel.members} members</span>
            </div>
          ) : null}
          <Button variant="ghost" size="sm" className="h-7 text-[10px] gap-1">
            <Calendar className="w-3 h-3" /> Schedule Meeting
          </Button>
        </div>

        {/* Channel AI summary */}
        {!isDM && activeChannel?.id === "engineering" && (
          <div className="mx-4 mt-3 p-3 rounded-lg bg-primary/5 border border-primary/15">
            <div className="flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3 h-3 text-primary" />
              <span className="text-[10px] font-semibold text-primary">Orion AI — Channel Summary</span>
            </div>
            <p className="text-[10px] text-muted-foreground leading-relaxed">Last 24h: 47 messages → 3 need your input. Key topics: Friday deploy, PR reviews, incident response</p>
            <button className="mt-2 text-[10px] text-primary font-medium hover:underline cursor-pointer">View My Action Items (3) →</button>
          </div>
        )}

        {/* Messages */}
        <ScrollArea className="flex-1 px-4 py-3">
          {isDM ? (
            <DMConversation onOpenThread={setThreadMsgId} />
          ) : activeChannel?.id === "engineering" ? (
            <ChannelConversation onOpenThread={setThreadMsgId} />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground text-xs">Select a conversation</div>
          )}
        </ScrollArea>

        {/* AI suggestion for channel */}
        {!isDM && activeChannel?.id === "engineering" && (
          <div className="mx-4 mb-2 p-2.5 rounded-lg bg-primary/5 border border-primary/10 flex items-start gap-2">
            <Sparkles className="w-3 h-3 text-primary mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="text-[10px] text-muted-foreground">Devon has been waiting 2h on PR #247 review. Post an ETA?</p>
              <div className="flex gap-2 mt-1.5">
                <button className="text-[9px] px-2 py-0.5 rounded bg-primary/15 text-primary font-medium hover:bg-primary/25 cursor-pointer">Post ETA</button>
                <button className="text-[9px] px-2 py-0.5 rounded bg-muted text-muted-foreground font-medium hover:bg-muted/80 cursor-pointer">Dismiss</button>
              </div>
            </div>
          </div>
        )}

        {/* Input */}
        <div className="p-3 border-t border-border flex items-center gap-2 shrink-0">
          <Input
            placeholder={isDM && activeContact ? `Message ${activeContact.name}... (Orion AI will handle this if you're in focus mode)` : `Message #${activeChannel?.name || ""}...`}
            className="flex-1 h-8 text-xs bg-muted/30 border-border"
          />
          <Button variant="ghost" size="icon" className="h-8 w-8"><Paperclip className="w-3.5 h-3.5" /></Button>
          {isDM && <Button variant="ghost" size="icon" className="h-8 w-8"><Clock className="w-3.5 h-3.5" /></Button>}
          <Button size="icon" className="h-8 w-8"><Send className="w-3.5 h-3.5" /></Button>
        </div>
      </div>

      {/* ── RIGHT: AI CONTEXT / THREAD ── */}
      <div className="w-[260px] shrink-0 border-l border-border flex flex-col bg-card/30">
        {threadMsgId !== null ? (
          <ThreadPanel msgId={threadMsgId} onClose={() => setThreadMsgId(null)} isChannel={!isDM} />
        ) : isDM ? (
          <AIContextPanel />
        ) : (
          <ChannelAIPanel />
        )}
      </div>
    </div>
  );
};

/* ─── DM Conversation ─── */
const DMConversation = ({ onOpenThread }: { onOpenThread: (id: number) => void }) => (
  <div className="space-y-3">
    {ALEX_MESSAGES.map((msg, i) => (
      <div key={msg.id}>
        {/* AI banner before AI reply */}
        {msg.id === 2 && (
          <div className="flex items-center gap-2 py-2 px-3 my-2 rounded-md bg-primary/5 border border-primary/10">
            <Sparkles className="w-3 h-3 text-primary shrink-0" />
            <span className="text-[10px] text-primary/80">Orion AI drafted a reply — Deep Focus was active</span>
            <button className="ml-auto text-[9px] px-2 py-0.5 rounded bg-accent/15 text-accent font-medium cursor-pointer">Review Draft</button>
          </div>
        )}
        <div className={`group flex flex-col ${msg.isYou ? "items-end" : "items-start"}`}>
          <div className={`max-w-[85%] rounded-lg px-3 py-2 ${msg.isYou ? "bg-accent/15 border border-accent/20" : "bg-muted/50 border border-border"}`}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-semibold">{msg.sender}</span>
              <span className="text-[9px] text-muted-foreground">{msg.time}</span>
              {msg.viaAI && <span className="text-[8px] px-1 py-0.5 rounded bg-primary/10 text-primary">via Orion AI</span>}
            </div>
            <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.text}</p>
            {msg.viaAI && <p className="text-[9px] text-success mt-1.5">Sent by Orion AI on your behalf ✓</p>}
            {msg.aiIntercepted && <p className="text-[9px] text-primary/60 mt-1.5 italic">Orion AI intercepted this message</p>}
          </div>
          <button onClick={() => onOpenThread(msg.id)} className="opacity-0 group-hover:opacity-100 text-[9px] text-muted-foreground hover:text-foreground mt-0.5 cursor-pointer transition-opacity">Reply in thread →</button>
        </div>
        {/* Calendar banner after msg 4 */}
        {msg.aiCalendar && (
          <div className="flex items-center gap-2 py-2 px-3 my-2 rounded-md bg-success/5 border border-success/15">
            <Sparkles className="w-3 h-3 text-success shrink-0" />
            <span className="text-[10px] text-success/80">Orion AI: Added 1:1 with Alex Thursday 2PM to your calendar ✓</span>
          </div>
        )}
      </div>
    ))}
  </div>
);

/* ─── Channel Conversation ─── */
const ChannelConversation = ({ onOpenThread }: { onOpenThread: (id: number) => void }) => (
  <div className="space-y-3">
    {ENG_MESSAGES.map((msg) => (
      <div key={msg.id}>
        {(msg as any).isIncident ? (
          <div className="flex items-center gap-2 py-2 px-3 rounded-md bg-destructive/10 border border-destructive/20">
            <span className="text-destructive text-sm">🔴</span>
            <div className="flex-1">
              <p className="text-[10px] text-destructive font-medium">{msg.text}</p>
              <span className="text-[9px] text-muted-foreground">{msg.time}</span>
            </div>
            <button className="text-[9px] px-2 py-0.5 rounded bg-destructive/15 text-destructive font-medium cursor-pointer">View Incident</button>
          </div>
        ) : (
          <div className="group flex flex-col items-start">
            <div className="max-w-[85%] rounded-lg px-3 py-2 bg-muted/50 border border-border">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-semibold">{msg.sender}</span>
                <span className="text-[9px] text-muted-foreground">{msg.time}</span>
              </div>
              <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              {(msg as any).action && (
                <button className="mt-2 text-[9px] px-2.5 py-1 rounded bg-accent/15 text-accent font-medium cursor-pointer hover:bg-accent/25">{(msg as any).action}</button>
              )}
            </div>
            {(msg as any).aiHandled && (
              <div className="flex items-center gap-1.5 mt-1 ml-1">
                <Sparkles className="w-2.5 h-2.5 text-primary" />
                <span className="text-[9px] text-primary/70">Orion AI replied on Sarah's behalf: "Auth refactor 80% done, update by 4PM" ✓</span>
              </div>
            )}
            <button onClick={() => onOpenThread(msg.id)} className="opacity-0 group-hover:opacity-100 text-[9px] text-muted-foreground hover:text-foreground mt-0.5 cursor-pointer transition-opacity">Reply in thread →</button>
          </div>
        )}
      </div>
    ))}
  </div>
);

/* ─── Thread Panel ─── */
const ThreadPanel = ({ msgId, onClose, isChannel }: { msgId: number; onClose: () => void; isChannel: boolean }) => {
  const source = isChannel ? ENG_MESSAGES : ALEX_MESSAGES;
  const parentMsg = source.find((m) => m.id === msgId);
  const replies = THREAD_REPLIES[msgId] || [];

  return (
    <>
      <div className="h-11 border-b border-border flex items-center justify-between px-3 shrink-0">
        <span className="text-xs font-medium">Thread</span>
        <button onClick={onClose} className="p-1 rounded hover:bg-muted/40 cursor-pointer"><X className="w-3.5 h-3.5 text-muted-foreground" /></button>
      </div>
      <ScrollArea className="flex-1 p-3">
        {parentMsg && (
          <div className="rounded-lg px-3 py-2 bg-muted/50 border border-border mb-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-semibold">{parentMsg.sender}</span>
              <span className="text-[9px] text-muted-foreground">{parentMsg.time}</span>
            </div>
            <p className="text-xs leading-relaxed whitespace-pre-wrap">{parentMsg.text}</p>
          </div>
        )}
        {replies.length > 0 ? replies.map((r, i) => (
          <div key={i} className="rounded-lg px-3 py-2 bg-muted/30 border border-border mb-2">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-semibold">{r.sender}</span>
              <span className="text-[9px] text-muted-foreground">{r.time}</span>
            </div>
            <p className="text-xs leading-relaxed">{r.text}</p>
          </div>
        )) : (
          <p className="text-[10px] text-muted-foreground text-center py-4">No replies yet</p>
        )}
      </ScrollArea>
      <div className="p-2 border-t border-border">
        <Input placeholder="Reply in thread..." className="h-7 text-xs bg-muted/30 border-border" />
      </div>
    </>
  );
};

/* ─── AI Context Panel (DM) ─── */
const AIContextPanel = () => (
  <>
    <div className="h-11 border-b border-border flex items-center gap-1.5 px-3 shrink-0">
      <Sparkles className="w-3.5 h-3.5 text-primary" />
      <span className="text-xs font-semibold">Orion AI Context</span>
    </div>
    <ScrollArea className="flex-1 p-3 space-y-4">
      <div className="space-y-4">
        {/* About */}
        <section>
          <h4 className="text-[9px] font-semibold tracking-widest text-muted-foreground uppercase mb-2">About This Conversation</h4>
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            Alex Chen is your direct manager. Last 1:1: Monday — discussed sprint goals. Open action items: 2
          </p>
        </section>

        {/* AI Actions */}
        <section>
          <h4 className="text-[9px] font-semibold tracking-widest text-muted-foreground uppercase mb-2">Orion AI Actions</h4>
          <div className="space-y-2">
            {[
              { text: "Replied to status update request on your behalf", time: "10:35 AM" },
              { text: "Added Thursday 1:1 to your calendar automatically", time: "10:37 AM" },
              { text: "Updated Jira PROJ-447 with 80% completion status", time: "10:35 AM" },
            ].map((a, i) => (
              <div key={i} className="flex items-start gap-1.5">
                <span className="text-success text-[10px] mt-0.5">✓</span>
                <div>
                  <p className="text-[10px] text-foreground/80">{a.text}</p>
                  <span className="text-[9px] text-muted-foreground">{a.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Suggested Replies */}
        <section>
          <h4 className="text-[9px] font-semibold tracking-widest text-muted-foreground uppercase mb-2">Suggested Replies</h4>
          <div className="flex flex-wrap gap-1.5">
            {["Thursday works ✓", "Can we do Friday instead?", "Sending full update now"].map((s) => (
              <button key={s} className="text-[10px] px-2.5 py-1 rounded-full bg-muted hover:bg-muted/70 text-foreground/80 cursor-pointer transition-colors">{s}</button>
            ))}
          </div>
        </section>

        {/* Meeting */}
        <section>
          <h4 className="text-[9px] font-semibold tracking-widest text-muted-foreground uppercase mb-2">Meeting Context</h4>
          <div className="rounded-lg border border-border p-3 bg-muted/20">
            <div className="flex items-center gap-1.5 mb-1">
              <Calendar className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs font-medium">1:1 with Alex</span>
            </div>
            <p className="text-[10px] text-muted-foreground">Thursday 2PM — 30 min</p>
            <button className="mt-2 text-[9px] text-primary font-medium hover:underline cursor-pointer">View in Calendar →</button>
          </div>
        </section>
      </div>
    </ScrollArea>
  </>
);

/* ─── Channel AI Panel ─── */
const ChannelAIPanel = () => (
  <>
    <div className="h-11 border-b border-border flex items-center gap-1.5 px-3 shrink-0">
      <Sparkles className="w-3.5 h-3.5 text-primary" />
      <span className="text-xs font-semibold">Channel Intelligence</span>
    </div>
    <ScrollArea className="flex-1 p-3">
      <div className="space-y-4">
        <section>
          <h4 className="text-[9px] font-semibold tracking-widest text-muted-foreground uppercase mb-2">Activity</h4>
          <p className="text-[10px] text-muted-foreground">47 messages in last 24h. 3 need your attention.</p>
        </section>
        <section>
          <h4 className="text-[9px] font-semibold tracking-widest text-muted-foreground uppercase mb-2">Your Action Items</h4>
          <div className="space-y-1.5">
            {["Review PR #247 (Devon)", "Reply to sprint velocity thread", "Check incident status"].map((item, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <ChevronRight className="w-2.5 h-2.5 text-primary" />
                <span className="text-[10px] text-foreground/80">{item}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </ScrollArea>
  </>
);

export default OrionMessages;
