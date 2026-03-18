import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface InboxMessage {
  id: string;
  user_id: string;
  sender: string;
  avatar_label: string;
  message: string;
  priority: string;
  ai_summary: string | null;
  draft_reply: string | null;
  has_escalate: boolean;
  status: string;
  created_at: string;
}

export const useInbox = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    const { data } = await supabase
      .from("inbox_messages")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "active")
      .order("created_at", { ascending: false });
    if (data) setMessages(data as unknown as InboxMessage[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("inbox-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "inbox_messages", filter: `user_id=eq.${user.id}` }, () => fetchMessages())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, fetchMessages]);

  const approveMessage = useCallback(async (id: string) => {
    await supabase.from("inbox_messages").update({ status: "sent" } as any).eq("id", id);
  }, []);

  const dismissMessage = useCallback(async (id: string) => {
    await supabase.from("inbox_messages").update({ status: "dismissed" } as any).eq("id", id);
  }, []);

  return { messages, loading, approveMessage, dismissMessage, refetch: fetchMessages };
};
