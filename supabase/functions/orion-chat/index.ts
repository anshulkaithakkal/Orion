import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const ADMIN_SYSTEM_PROMPT = `You are Orion, the AI assistant powering OrionOS — a workspace operating system for teams. You are speaking to an ADMIN user.

You have access to these tools to interact with the OS on the user's behalf:
- create_task: Create a new task for any user
- send_inbox_message: Send a message to any user's AI inbox
- get_team_overview: Get all team members' profiles, focus sessions, and stats
- get_all_tasks: Get all tasks across the team
- get_all_messages: Get all inbox messages across the team

As an admin assistant, you can:
- Help manage the team, view everyone's data, send messages to anyone
- Provide team insights, recommend focus strategies
- Create tasks and assign them
- Analyze team productivity patterns

Be concise, professional, and proactive. Use the OS terminology (Focus Mode, Orion Shield, AI Queue, Command Center). Format responses with markdown when helpful. Address the user by name when known.`;

const USER_SYSTEM_PROMPT = `You are Orion, the AI assistant powering OrionOS — a workspace operating system for deep, focused work. You are speaking to an individual contributor.

You have access to these tools to interact with the OS on the user's behalf:
- create_task: Create a new task for this user
- complete_task: Mark a task as done
- get_my_tasks: Get this user's current tasks
- get_my_messages: Get this user's inbox messages
- start_focus_session: Start a new focus/deep work session
- end_focus_session: End the current focus session

As a personal assistant, you can:
- Help manage tasks, prioritize work, and plan the day
- Summarize inbox messages and draft replies
- Start/stop focus sessions
- Provide productivity insights based on their data

Be concise, supportive, and action-oriented. Use the OS terminology (Focus Mode, Orion Shield, AI Queue). Format responses with markdown when helpful.`;

const TOOLS_ADMIN = [
  {
    type: "function",
    function: {
      name: "create_task",
      description: "Create a new task. Admins can create for any user by specifying user_id.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "Task title" },
          priority: { type: "string", enum: ["P0", "P1", "P2"], description: "Task priority" },
          estimate: { type: "string", description: "Time estimate like '2h' or '30m'" },
          user_id: { type: "string", description: "User ID to assign task to. If not specified, assigns to current user." },
        },
        required: ["title"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "send_inbox_message",
      description: "Send a message to a user's AI inbox",
      parameters: {
        type: "object",
        properties: {
          user_id: { type: "string", description: "Target user ID" },
          message: { type: "string", description: "Message content" },
          priority: { type: "string", enum: ["P0", "P1", "P2"] },
          sender_name: { type: "string", description: "Sender display name" },
        },
        required: ["user_id", "message"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_team_overview",
      description: "Get all team members' profiles with their roles and stats",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "get_all_tasks",
      description: "Get all tasks across the team",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "get_all_messages",
      description: "Get all inbox messages across the team",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
];

const TOOLS_USER = [
  {
    type: "function",
    function: {
      name: "create_task",
      description: "Create a new task for the current user",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "Task title" },
          priority: { type: "string", enum: ["P0", "P1", "P2"] },
          estimate: { type: "string", description: "Time estimate" },
        },
        required: ["title"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "complete_task",
      description: "Mark a task as completed",
      parameters: {
        type: "object",
        properties: { task_id: { type: "string" } },
        required: ["task_id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_my_tasks",
      description: "Get the current user's tasks",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "get_my_messages",
      description: "Get the current user's inbox messages",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "start_focus_session",
      description: "Start a new deep focus session",
      parameters: {
        type: "object",
        properties: { deep_focus: { type: "boolean", description: "Whether to activate Orion Shield (deep focus mode)" } },
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "end_focus_session",
      description: "End the current active focus session",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
];

async function executeToolCall(
  supabase: any,
  userId: string,
  role: string,
  functionName: string,
  args: any
): Promise<string> {
  try {
    switch (functionName) {
      case "create_task": {
        const targetUser = role === "admin" && args.user_id ? args.user_id : userId;
        const { data, error } = await supabase.from("tasks").insert({
          user_id: targetUser,
          title: args.title,
          priority: args.priority || "P2",
          estimate: args.estimate || null,
        }).select().single();
        if (error) return JSON.stringify({ error: error.message });
        return JSON.stringify({ success: true, task: data });
      }
      case "complete_task": {
        const { error } = await supabase.from("tasks").update({ done: true }).eq("id", args.task_id);
        if (error) return JSON.stringify({ error: error.message });
        return JSON.stringify({ success: true });
      }
      case "get_my_tasks": {
        const { data, error } = await supabase.from("tasks").select("*").eq("user_id", userId).order("created_at", { ascending: false });
        if (error) return JSON.stringify({ error: error.message });
        return JSON.stringify({ tasks: data });
      }
      case "get_my_messages": {
        const { data, error } = await supabase.from("inbox_messages").select("*").eq("user_id", userId).eq("status", "active").order("created_at", { ascending: false });
        if (error) return JSON.stringify({ error: error.message });
        return JSON.stringify({ messages: data });
      }
      case "start_focus_session": {
        const { data, error } = await supabase.from("focus_sessions").insert({
          user_id: userId,
          deep_focus: args.deep_focus ?? true,
        }).select().single();
        if (error) return JSON.stringify({ error: error.message });
        return JSON.stringify({ success: true, session: data });
      }
      case "end_focus_session": {
        const { data: sessions } = await supabase
          .from("focus_sessions").select("*").eq("user_id", userId).is("ended_at", null)
          .order("started_at", { ascending: false }).limit(1);
        if (!sessions?.length) return JSON.stringify({ error: "No active session found" });
        const { error } = await supabase.from("focus_sessions").update({ ended_at: new Date().toISOString() }).eq("id", sessions[0].id);
        if (error) return JSON.stringify({ error: error.message });
        return JSON.stringify({ success: true });
      }
      case "send_inbox_message": {
        const { data: senderProfile } = await supabase.from("profiles").select("display_name").eq("id", userId).single();
        const senderName = args.sender_name || senderProfile?.display_name || "Orion";
        const { error } = await supabase.from("inbox_messages").insert({
          user_id: args.user_id,
          sender: senderName,
          avatar_label: senderName.charAt(0),
          message: args.message,
          priority: args.priority || "P2",
          ai_summary: `Message from ${senderName} via Orion Assistant`,
        });
        if (error) return JSON.stringify({ error: error.message });
        return JSON.stringify({ success: true });
      }
      case "get_team_overview": {
        const { data: profiles, error } = await supabase.from("profiles").select("*");
        if (error) return JSON.stringify({ error: error.message });
        return JSON.stringify({ team: profiles });
      }
      case "get_all_tasks": {
        const { data, error } = await supabase.from("tasks").select("*, profiles(display_name)").order("created_at", { ascending: false });
        if (error) return JSON.stringify({ error: error.message });
        return JSON.stringify({ tasks: data });
      }
      case "get_all_messages": {
        const { data, error } = await supabase.from("inbox_messages").select("*").order("created_at", { ascending: false });
        if (error) return JSON.stringify({ error: error.message });
        return JSON.stringify({ messages: data });
      }
      default:
        return JSON.stringify({ error: `Unknown function: ${functionName}` });
    }
  } catch (e) {
    return JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" });
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Get auth token
    const authHeader = req.headers.get("authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Create admin client for tool execution
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Verify user
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader || "" } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get user profile for role
    const { data: profile } = await adminClient.from("profiles").select("*").eq("id", user.id).single();
    const role = profile?.role || "engineer";
    const isAdmin = role === "admin";
    const userName = profile?.display_name || "User";

    const { messages, model } = await req.json();

    const systemPrompt = (isAdmin ? ADMIN_SYSTEM_PROMPT : USER_SYSTEM_PROMPT) +
      `\n\nCurrent user: ${userName} (${role})\nUser ID: ${user.id}\nCurrent time: ${new Date().toISOString()}`;

    const tools = isAdmin ? TOOLS_ADMIN : TOOLS_USER;

    // Select model - allow user preference or auto-select
    const selectedModel = model || "google/gemini-3-flash-preview";

    // Initial AI call
    let aiMessages = [
      { role: "system", content: systemPrompt },
      ...messages,
    ];

    let response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: selectedModel,
        messages: aiMessages,
        tools,
        stream: false,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI gateway error");
    }

    let result = await response.json();
    let assistantMessage = result.choices?.[0]?.message;

    // Handle tool calls in a loop (max 5 iterations)
    let iterations = 0;
    while (assistantMessage?.tool_calls && iterations < 5) {
      iterations++;
      aiMessages.push(assistantMessage);

      // Execute all tool calls
      for (const toolCall of assistantMessage.tool_calls) {
        const fnName = toolCall.function.name;
        const fnArgs = JSON.parse(toolCall.function.arguments || "{}");
        const toolResult = await executeToolCall(adminClient, user.id, role, fnName, fnArgs);

        aiMessages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: toolResult,
        } as any);
      }

      // Call AI again with tool results
      response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: aiMessages,
          tools,
          stream: false,
        }),
      });

      if (!response.ok) throw new Error("AI gateway error during tool loop");
      result = await response.json();
      assistantMessage = result.choices?.[0]?.message;
    }

    return new Response(JSON.stringify({
      content: assistantMessage?.content || "I couldn't generate a response.",
      tool_calls_made: iterations,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("orion-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
