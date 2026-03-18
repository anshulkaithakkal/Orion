import { useState, useCallback } from "react";
import { Check, Pencil, X, AlertTriangle, Sparkles } from "lucide-react";
import { useNotifications } from "@/contexts/NotificationContext";
import { useUser } from "@/contexts/UserContext";
import { useInbox, InboxMessage as RealInboxMessage } from "@/hooks/useInbox";

type Priority = "P0" | "P1" | "P2";
type FilterTab = "All" | "P0" | "P1" | "P2";

interface DemoMessage {
  id: string;
  sender: string;
  avatarLabel: string;
  avatarColor: string;
  time: string;
  message: string;
  priority: Priority;
  aiSummary: string;
  draftReply: string;
  hasEscalate?: boolean;
}

const DEMO_MESSAGES: DemoMessage[] = [
  { id: "m1", sender: "Jake (PM)", avatarLabel: "J", avatarColor: "bg-warning/20 text-warning", time: "10:32 AM", message: "Hey, can you give me a status update on the auth refactor?", priority: "P1", aiSummary: "PM requesting auth refactor status for board presentation", draftReply: "Hey Jake, auth refactor is ~80% complete. Core flows done, running final edge case tests." },
  { id: "m2", sender: "DevOps Alert", avatarLabel: "⚠", avatarColor: "bg-destructive/20 text-destructive", time: "10:41 AM", message: "ALERT: Payment service latency spike detected. P99 at 4200ms.", priority: "P0", aiSummary: "Critical production issue — payment service exceeding latency thresholds by 2x", draftReply: "Acknowledged. Investigating payment service latency spike now.", hasEscalate: true },
  { id: "m3", sender: "Priya (Design)", avatarLabel: "P", avatarColor: "bg-secondary/20 text-secondary", time: "11:05 AM", message: "No rush! Can you review the new onboarding flow mockups?", priority: "P2", aiSummary: "Async design review request, no deadline", draftReply: "Hey Priya! I'll take a look at the Figma mockups this afternoon." },
];

const PRIORITY_BADGE: Record<string, string> = {
  P0: "bg-destructive/15 text-destructive border-destructive/30",
  P1: "bg-warning/15 text-warning border-warning/30",
  P2: "bg-secondary/15 text-secondary border-secondary/30",
};

const PRIORITY_RING: Record<string, string> = { P0: "p0-pulse-border border-destructive/60", P1: "", P2: "" };
const FILTER_TABS: FilterTab[] = ["All", "P0", "P1", "P2"];

const AVATAR_COLORS = ["bg-warning/20 text-warning", "bg-destructive/20 text-destructive", "bg-secondary/20 text-secondary", "bg-success/20 text-success", "bg-primary/20 text-primary"];

// Card for both demo and real messages
const InboxCard = ({ sender, avatarLabel, avatarColor, message, priority, aiSummary, draftReply, hasEscalate, onApprove, onDismiss }: {
  sender: string; avatarLabel: string; avatarColor: string; message: string; priority: string;
  aiSummary?: string | null; draftReply?: string | null; hasEscalate?: boolean;
  onApprove: () => void; onDismiss: () => void;
}) => {
  const [status, setStatus] = useState<"active" | "sent" | "dismissed">("active");
  if (status === "dismissed") return null;

  return (
    <div className={`relative border border-steel-border rounded-lg overflow-hidden transition-all duration-500 ${
      status === "sent" ? "opacity-0 scale-95" : ""
    } ${PRIORITY_RING[priority] || ""}`}>
      {status === "sent" && (
        <div className="absolute inset-0 z-10 bg-success/10 border border-success/30 rounded-lg flex items-center justify-center animate-fade-in">
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center animate-scale-in">
              <Check className="w-5 h-5 text-success" />
            </div>
            <span className="text-success text-xs font-medium tracking-wider">Sent by Orion AI</span>
          </div>
        </div>
      )}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${avatarColor}`}>{avatarLabel}</div>
            <span className="text-xs font-medium text-foreground">{sender}</span>
          </div>
          <span className={`text-[9px] px-2 py-0.5 rounded-full font-semibold border ${PRIORITY_BADGE[priority] || PRIORITY_BADGE.P2}`}>{priority}</span>
        </div>
        <p className="text-xs text-foreground/80 leading-relaxed">{message}</p>
        {aiSummary && (
          <div className="bg-[hsl(270_40%_15%/0.4)] border border-[hsl(270_40%_30%/0.3)] rounded-md p-3">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Sparkles className="w-3 h-3 text-[hsl(270_60%_70%)]" />
              <span className="text-[9px] font-semibold tracking-wider uppercase text-[hsl(270_60%_70%)]">Orion AI Summary</span>
            </div>
            <p className="text-xs text-foreground/70 leading-relaxed">{aiSummary}</p>
          </div>
        )}
        {draftReply && (
          <div className="bg-muted/30 border border-steel-border/50 rounded-md p-3">
            <div className="flex items-center gap-1.5 mb-1.5">
              <Sparkles className="w-3 h-3 text-primary/70" />
              <span className="text-[9px] font-semibold tracking-wider uppercase text-primary/70">Orion AI Draft Reply</span>
            </div>
            <p className="text-xs text-foreground/70 leading-relaxed italic">{draftReply}</p>
          </div>
        )}
        <div className="flex items-center gap-2 pt-1">
          <button onClick={() => { setStatus("sent"); onApprove(); setTimeout(() => setStatus("dismissed"), 1500); }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-md text-[10px] font-medium bg-success/10 text-success border border-success/20 hover:bg-success/20 transition-colors cursor-pointer">
            <Check className="w-3 h-3" /> Approve
          </button>
          <button className="flex items-center gap-1 px-3 py-1.5 rounded-md text-[10px] font-medium bg-secondary/10 text-secondary border border-secondary/20 hover:bg-secondary/20 transition-colors cursor-pointer">
            <Pencil className="w-3 h-3" /> Edit
          </button>
          <button onClick={() => { setStatus("dismissed"); onDismiss(); }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-md text-[10px] font-medium bg-muted/50 text-muted-foreground border border-steel-border hover:bg-muted transition-colors cursor-pointer">
            <X className="w-3 h-3" /> Dismiss
          </button>
          {hasEscalate && (
            <button className="flex items-center gap-1 px-3 py-1.5 rounded-md text-[10px] font-medium bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/20 transition-colors cursor-pointer ml-auto">
              <AlertTriangle className="w-3 h-3" /> Escalate
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const AIInbox = () => {
  const { addNotification } = useNotifications();
  const { user } = useUser();
  const isDemo = user?.isDemo;
  const inboxHook = useInbox();

  const [activeTab, setActiveTab] = useState<FilterTab>("All");
  const [demoMessages, setDemoMessages] = useState(DEMO_MESSAGES);

  // Build unified list
  const realMessages = inboxHook.messages;
  const allMessages = isDemo
    ? demoMessages.map(m => ({ id: m.id, sender: m.sender, avatarLabel: m.avatarLabel, avatarColor: m.avatarColor, message: m.message, priority: m.priority, aiSummary: m.aiSummary, draftReply: m.draftReply, hasEscalate: m.hasEscalate }))
    : realMessages.map((m, i) => ({ id: m.id, sender: m.sender, avatarLabel: m.avatar_label, avatarColor: AVATAR_COLORS[i % AVATAR_COLORS.length], message: m.message, priority: m.priority, aiSummary: m.ai_summary, draftReply: m.draft_reply, hasEscalate: m.has_escalate }));

  const filtered = activeTab === "All" ? allMessages : allMessages.filter(m => m.priority === activeTab);

  const handleApprove = useCallback((id: string, sender: string) => {
    if (isDemo) {
      setDemoMessages(prev => prev.filter(m => m.id !== id));
    } else {
      inboxHook.approveMessage(id);
    }
    addNotification(`Reply sent to ${sender.split(" ")[0]}`);
  }, [isDemo, inboxHook, addNotification]);

  const handleDismiss = useCallback((id: string) => {
    if (isDemo) {
      setDemoMessages(prev => prev.filter(m => m.id !== id));
    } else {
      inboxHook.dismissMessage(id);
    }
  }, [isDemo, inboxHook]);

  return (
    <div className="space-y-4 pb-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <h2 className="text-sm font-medium tracking-wide text-foreground">AI Inbox</h2>
          <span className="text-[9px] px-2 py-0.5 rounded-full bg-primary/15 text-primary font-semibold border border-primary/20">{allMessages.length}</span>
        </div>
      </div>
      <div className="flex items-center gap-1 p-0.5 bg-background/50 rounded-lg w-fit">
        {FILTER_TABS.map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 rounded-md text-[10px] font-medium tracking-wider uppercase transition-colors cursor-pointer ${
              activeTab === tab ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}>{tab}</button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.length > 0 ? filtered.map((msg) => (
          <InboxCard key={msg.id} sender={msg.sender} avatarLabel={msg.avatarLabel} avatarColor={msg.avatarColor}
            message={msg.message} priority={msg.priority} aiSummary={msg.aiSummary} draftReply={msg.draftReply}
            hasEscalate={msg.hasEscalate}
            onApprove={() => handleApprove(msg.id, msg.sender)}
            onDismiss={() => handleDismiss(msg.id)} />
        )) : (
          <div className="text-center py-8">
            <p className="text-xs text-muted-foreground">{isDemo ? "No messages matching this filter" : "No messages in your inbox"}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIInbox;
