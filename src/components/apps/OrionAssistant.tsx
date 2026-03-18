import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Sparkles, Loader2, RotateCcw, ChevronDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/contexts/UserContext";
import ReactMarkdown from "react-markdown";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  toolCalls?: number;
  timestamp: Date;
}

const GREETING_USER = "Hey! I'm **Orion**, your workspace AI. I can help you manage tasks, check your inbox, start focus sessions, and more. What would you like to do?";
const GREETING_ADMIN = "Welcome, Commander. I'm **Orion**, your team intelligence assistant. I can help you manage the team, view stats, send messages, assign tasks, and more. How can I help?";

const MODEL_OPTIONS = [
  { id: "google/gemini-3-flash-preview", label: "Gemini Flash", desc: "Fast & capable" },
  { id: "google/gemini-2.5-pro", label: "Gemini Pro", desc: "Complex reasoning" },
  { id: "openai/gpt-5-mini", label: "GPT-5 Mini", desc: "Balanced" },
  { id: "openai/gpt-5", label: "GPT-5", desc: "Max quality" },
];

const OrionAssistant = () => {
  const { user } = useUser();
  const isAdmin = user?.role === "admin" || user?.role === "lead";
  const isDemo = user?.isDemo;

  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: isAdmin ? GREETING_ADMIN : GREETING_USER, timestamp: new Date() },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState(MODEL_OPTIONS[0].id);
  const [showModelPicker, setShowModelPicker] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = { role: "user", content: text, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    if (isDemo) {
      // Demo mode: fake response
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "This is a demo environment. In the real app, I'd use AI to help you manage tasks, focus sessions, and your inbox. Try signing in to experience the full Orion Assistant!",
            timestamp: new Date(),
          },
        ]);
        setLoading(false);
      }, 1200);
      return;
    }

    try {
      const chatHistory = [...messages.filter(m => m.role === "user" || m.role === "assistant"), userMsg]
        .map(m => ({ role: m.role, content: m.content }));

      const { data, error } = await supabase.functions.invoke("orion-chat", {
        body: { messages: chatHistory, model: selectedModel },
      });

      if (error) throw error;

      if (data?.error) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: `⚠️ ${data.error}`, timestamp: new Date() },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.content,
            toolCalls: data.tool_calls_made,
            timestamp: new Date(),
          },
        ]);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `⚠️ Something went wrong. Please try again.`, timestamp: new Date() },
      ]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages, isDemo, selectedModel]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([
      { role: "assistant", content: isAdmin ? GREETING_ADMIN : GREETING_USER, timestamp: new Date() },
    ]);
  };

  return (
    <div className="flex flex-col h-full -m-4">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-steel-border shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-xs font-semibold text-foreground tracking-wide">Orion AI</span>
          <span className="text-[8px] px-1.5 py-0.5 rounded bg-primary/15 text-primary font-medium tracking-wider uppercase">
            {isAdmin ? "Admin" : "Personal"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {/* Model Picker */}
          <div className="relative">
            <button
              onClick={() => setShowModelPicker(!showModelPicker)}
              className="flex items-center gap-1 px-2 py-1 rounded-md border border-steel-border text-[9px] text-muted-foreground hover:text-foreground hover:border-muted-foreground/40 transition-colors cursor-pointer"
            >
              {MODEL_OPTIONS.find(m => m.id === selectedModel)?.label}
              <ChevronDown className="w-2.5 h-2.5" />
            </button>
            {showModelPicker && (
              <div className="absolute right-0 top-full mt-1 z-50 bg-card border border-steel-border rounded-lg shadow-xl py-1 min-w-[180px]">
                {MODEL_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => { setSelectedModel(m.id); setShowModelPicker(false); }}
                    className={`w-full text-left px-3 py-2 text-xs hover:bg-muted/50 transition-colors cursor-pointer ${
                      selectedModel === m.id ? "text-primary" : "text-foreground"
                    }`}
                  >
                    <span className="font-medium">{m.label}</span>
                    <span className="text-muted-foreground ml-2">{m.desc}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button onClick={clearChat} className="p-1 rounded-md text-muted-foreground hover:text-foreground transition-colors cursor-pointer" title="Clear chat">
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-auto px-4 py-3 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-lg px-3 py-2.5 ${
              msg.role === "user"
                ? "bg-primary/15 border border-primary/20"
                : "bg-muted/30 border border-steel-border"
            }`}>
              {msg.role === "assistant" && (
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Sparkles className="w-3 h-3 text-primary/70" />
                  <span className="text-[9px] font-semibold tracking-wider uppercase text-primary/70">Orion</span>
                  {msg.toolCalls && msg.toolCalls > 0 && (
                    <span className="text-[8px] px-1 py-0.5 rounded bg-success/15 text-success font-medium">
                      {msg.toolCalls} action{msg.toolCalls > 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              )}
              <div className="text-xs text-foreground/90 leading-relaxed prose prose-invert prose-xs max-w-none [&_p]:my-1 [&_ul]:my-1 [&_ol]:my-1 [&_li]:my-0.5 [&_strong]:text-foreground [&_code]:text-primary/80 [&_code]:bg-muted/50 [&_code]:px-1 [&_code]:rounded">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-muted/30 border border-steel-border rounded-lg px-3 py-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3 h-3 text-primary/70" />
                <div className="flex gap-1">
                  <span className="typing-dot w-1.5 h-1.5 rounded-full bg-primary/60" />
                  <span className="typing-dot w-1.5 h-1.5 rounded-full bg-primary/60" />
                  <span className="typing-dot w-1.5 h-1.5 rounded-full bg-primary/60" />
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-steel-border shrink-0">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isAdmin ? "Ask Orion about your team..." : "Ask Orion anything..."}
            rows={1}
            className="flex-1 px-3 py-2 rounded-lg border border-steel-border bg-background text-xs text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-1 focus:ring-primary/50 resize-none max-h-[80px]"
            style={{ minHeight: "36px" }}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || loading}
            className="p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          </button>
        </div>
        <p className="text-[9px] text-muted-foreground/50 mt-1.5 text-center">
          Orion can take actions on your behalf · Model: {MODEL_OPTIONS.find(m => m.id === selectedModel)?.label}
        </p>
      </div>
    </div>
  );
};

export default OrionAssistant;
