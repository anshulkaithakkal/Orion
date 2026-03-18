import { useState, useEffect, useCallback } from "react";
import { Users, Send, Shield, RefreshCw, Mail, CheckSquare } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Profile {
  id: string;
  username: string;
  display_name: string;
  role: string;
  created_at: string;
}

interface Stats {
  totalTasks: number;
  completedTasks: number;
  activeMessages: number;
  activeSessions: number;
}

const AdminPanel = () => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [stats, setStats] = useState<Stats>({ totalTasks: 0, completedTasks: 0, activeMessages: 0, activeSessions: 0 });
  const [loading, setLoading] = useState(true);

  // Send message form
  const [targetUserId, setTargetUserId] = useState("");
  const [msgSender, setMsgSender] = useState("");
  const [msgText, setMsgText] = useState("");
  const [msgPriority, setMsgPriority] = useState("P2");
  const [msgSummary, setMsgSummary] = useState("");
  const [msgDraft, setMsgDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [profilesRes, tasksRes, inboxRes, sessionsRes] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at"),
      supabase.from("tasks").select("id, done"),
      supabase.from("inbox_messages").select("id, status").eq("status", "active"),
      supabase.from("focus_sessions").select("id, ended_at").is("ended_at", null),
    ]);

    if (profilesRes.data) setProfiles(profilesRes.data as unknown as Profile[]);
    setStats({
      totalTasks: tasksRes.data?.length || 0,
      completedTasks: tasksRes.data?.filter((t: any) => t.done).length || 0,
      activeMessages: inboxRes.data?.length || 0,
      activeSessions: sessionsRes.data?.length || 0,
    });
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const sendMessage = useCallback(async () => {
    if (!targetUserId || !msgSender || !msgText) return;
    setSending(true);
    await supabase.from("inbox_messages").insert({
      user_id: targetUserId,
      sender: msgSender,
      avatar_label: msgSender.charAt(0).toUpperCase(),
      message: msgText,
      priority: msgPriority,
      ai_summary: msgSummary || null,
      draft_reply: msgDraft || null,
    } as any);
    setSending(false);
    setSentSuccess(true);
    setMsgSender("");
    setMsgText("");
    setMsgSummary("");
    setMsgDraft("");
    setTimeout(() => setSentSuccess(false), 2000);
    fetchData();
  }, [targetUserId, msgSender, msgText, msgPriority, msgSummary, msgDraft, fetchData]);

  if (loading) {
    return <div className="flex items-center justify-center py-12"><div className="text-muted-foreground text-sm animate-pulse">Loading admin data...</div></div>;
  }

  return (
    <div className="space-y-6 pb-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Shield className="w-5 h-5 text-primary" />
        <h2 className="text-base font-display font-bold text-foreground">Admin Panel</h2>
        <button onClick={fetchData} className="ml-auto p-1.5 rounded-md border border-steel-border text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Users", value: profiles.length, icon: Users },
          { label: "Total Tasks", value: stats.totalTasks, icon: CheckSquare },
          { label: "Active Messages", value: stats.activeMessages, icon: Mail },
          { label: "Focus Sessions", value: stats.activeSessions, icon: Shield },
        ].map((s) => (
          <div key={s.label} className="bg-background/50 border border-steel-border rounded-lg p-3 text-center">
            <s.icon className="w-4 h-4 text-primary/70 mx-auto mb-1" />
            <p className="text-lg font-display font-bold text-foreground">{s.value}</p>
            <p className="text-[9px] text-muted-foreground uppercase tracking-wider">{s.label}</p>
          </div>
        ))}
      </div>

      {/* User List */}
      <div className="bg-background/50 border border-steel-border rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-steel-border flex items-center gap-2">
          <Users className="w-3.5 h-3.5 text-muted-foreground" />
          <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">All Users</h3>
        </div>
        <div className="divide-y divide-steel-border/50">
          {profiles.map((p) => (
            <div key={p.id} className="px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-xs font-semibold text-primary">
                {p.display_name.charAt(0)}
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-foreground">{p.display_name}</p>
                <p className="text-[10px] text-muted-foreground">@{p.username}</p>
              </div>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-secondary/15 text-secondary font-medium uppercase">
                {p.role}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Send Message to User */}
      <div className="bg-background/50 border border-steel-border rounded-lg p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Send className="w-3.5 h-3.5 text-muted-foreground" />
          <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">Send Message to User</h3>
        </div>

        <select
          value={targetUserId}
          onChange={(e) => setTargetUserId(e.target.value)}
          className="w-full px-3 py-2 rounded-md border border-steel-border bg-background text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
        >
          <option value="">Select recipient...</option>
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>{p.display_name} (@{p.username})</option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-2">
          <input
            value={msgSender} onChange={(e) => setMsgSender(e.target.value)}
            placeholder="Sender name (e.g. Jake (PM))"
            className="px-3 py-2 rounded-md border border-steel-border bg-background text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
          />
          <select value={msgPriority} onChange={(e) => setMsgPriority(e.target.value)}
            className="px-3 py-2 rounded-md border border-steel-border bg-background text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50">
            <option value="P0">P0 - Critical</option>
            <option value="P1">P1 - High</option>
            <option value="P2">P2 - Normal</option>
          </select>
        </div>

        <textarea
          value={msgText} onChange={(e) => setMsgText(e.target.value)}
          placeholder="Message content..."
          className="w-full h-16 px-3 py-2 rounded-md border border-steel-border bg-background text-sm text-foreground placeholder:text-muted-foreground/40 resize-none focus:outline-none focus:ring-1 focus:ring-primary/50"
        />

        <input
          value={msgSummary} onChange={(e) => setMsgSummary(e.target.value)}
          placeholder="AI Summary (optional)"
          className="w-full px-3 py-2 rounded-md border border-steel-border bg-background text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
        />

        <input
          value={msgDraft} onChange={(e) => setMsgDraft(e.target.value)}
          placeholder="Draft reply suggestion (optional)"
          className="w-full px-3 py-2 rounded-md border border-steel-border bg-background text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50"
        />

        <button
          onClick={sendMessage}
          disabled={!targetUserId || !msgSender || !msgText || sending}
          className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
            sentSuccess
              ? "bg-success/15 text-success border border-success/30"
              : "bg-primary text-primary-foreground hover:bg-primary/90"
          } ${(!targetUserId || !msgSender || !msgText) ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <Send className="w-3 h-3" />
          {sentSuccess ? "Message Sent!" : sending ? "Sending..." : "Send Message"}
        </button>
      </div>
    </div>
  );
};

export default AdminPanel;
