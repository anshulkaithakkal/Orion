import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface FocusSession {
  id: string;
  user_id: string;
  started_at: string;
  ended_at: string | null;
  deep_focus: boolean;
  interruptions: number;
}

export const useFocusSession = () => {
  const { user } = useAuth();
  const [activeSession, setActiveSession] = useState<FocusSession | null>(null);
  const [todaySessions, setTodaySessions] = useState<FocusSession[]>([]);

  const fetchSessions = useCallback(async () => {
    if (!user) return;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const { data } = await supabase
      .from("focus_sessions")
      .select("*")
      .eq("user_id", user.id)
      .gte("started_at", todayStart.toISOString())
      .order("started_at", { ascending: false });

    if (data) {
      const sessions = data as unknown as FocusSession[];
      setTodaySessions(sessions);
      const active = sessions.find(s => !s.ended_at);
      setActiveSession(active || null);
    }
  }, [user]);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  const startSession = useCallback(async (deepFocus = false) => {
    if (!user) return;
    const { data } = await supabase
      .from("focus_sessions")
      .insert({ user_id: user.id, deep_focus: deepFocus } as any)
      .select()
      .single();
    if (data) {
      setActiveSession(data as unknown as FocusSession);
      fetchSessions();
    }
  }, [user, fetchSessions]);

  const endSession = useCallback(async () => {
    if (!activeSession) return;
    await supabase
      .from("focus_sessions")
      .update({ ended_at: new Date().toISOString() } as any)
      .eq("id", activeSession.id);
    setActiveSession(null);
    fetchSessions();
  }, [activeSession, fetchSessions]);

  const toggleDeepFocus = useCallback(async (deepFocus: boolean) => {
    if (deepFocus) {
      await startSession(true);
    } else if (activeSession?.deep_focus) {
      await endSession();
    }
  }, [activeSession, startSession, endSession]);

  const totalFocusSeconds = todaySessions.reduce((acc, s) => {
    const start = new Date(s.started_at).getTime();
    const end = s.ended_at ? new Date(s.ended_at).getTime() : Date.now();
    return acc + Math.floor((end - start) / 1000);
  }, 0);

  const totalInterruptions = todaySessions.reduce((acc, s) => acc + s.interruptions, 0);

  return { activeSession, todaySessions, totalFocusSeconds, totalInterruptions, startSession, endSession, toggleDeepFocus, refetch: fetchSessions };
};
