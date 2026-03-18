import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const users = [
      {
        email: "aarurkar@orion.app",
        password: "test123",
        username: "aarurkar",
        display_name: "Aaryan",
        role: "admin",
      },
      {
        email: "anshulkaith@orion.app",
        password: "anshul123",
        username: "anshulkaith",
        display_name: "Anshul",
        role: "engineer",
      },
      {
        email: "priyasharma@orion.app",
        password: "priya123",
        username: "priyasharma",
        display_name: "Priya Sharma",
        role: "designer",
      },
      {
        email: "vikramsingh@orion.app",
        password: "vikram123",
        username: "vikramsingh",
        display_name: "Vikram Singh",
        role: "analyst",
      },
    ];

    const results = [];
    const createdUserIds: Record<string, string> = {};

    for (const user of users) {
      // Check if user already exists
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id, username")
        .eq("username", user.username)
        .maybeSingle();

      if (existingProfile) {
        results.push({ username: user.username, status: "already_exists", id: existingProfile.id });
        createdUserIds[user.username] = existingProfile.id;
        continue;
      }

      const { data, error } = await supabase.auth.admin.createUser({
        email: user.email,
        password: user.password,
        email_confirm: true,
        user_metadata: {
          username: user.username,
          display_name: user.display_name,
          role: user.role,
        },
      });

      if (error) {
        results.push({ username: user.username, status: "error", error: error.message });
      } else {
        results.push({ username: user.username, status: "created", id: data.user.id });
        createdUserIds[user.username] = data.user.id;
      }
    }

    // Seed data for each user
    const seedResults = [];

    // --- Anshul (Engineer) ---
    if (createdUserIds["anshulkaith"]) {
      const uid = createdUserIds["anshulkaith"];
      
      // Tasks
      const { error: t1 } = await supabase.from("tasks").upsert([
        { user_id: uid, title: "Refactor auth middleware for JWT rotation", priority: "P1", estimate: "3h", done: false },
        { user_id: uid, title: "Write unit tests for payment service", priority: "P2", estimate: "2h", done: false },
        { user_id: uid, title: "Fix CORS issue on staging API", priority: "P0", estimate: "1h", done: true },
      ], { onConflict: "id", ignoreDuplicates: true });
      seedResults.push({ user: "anshulkaith", table: "tasks", error: t1?.message });

      // Inbox messages
      const { error: m1 } = await supabase.from("inbox_messages").upsert([
        { user_id: uid, sender: "Aaryan (Admin)", avatar_label: "A", message: "Can you review the deployment pipeline changes before EOD?", priority: "P1", ai_summary: "Admin requesting pipeline review before end of day", draft_reply: "Sure, I'll take a look at the pipeline changes this afternoon.", status: "active" },
        { user_id: uid, sender: "Priya (Design)", avatar_label: "P", message: "The new component library mockups are ready for review in Figma", priority: "P2", ai_summary: "Design review request for component library", draft_reply: "Thanks Priya! I'll check out the Figma designs after lunch.", status: "active" },
      ], { onConflict: "id", ignoreDuplicates: true });
      seedResults.push({ user: "anshulkaith", table: "inbox_messages", error: m1?.message });

      // Focus session
      const { error: f1 } = await supabase.from("focus_sessions").upsert([
        { user_id: uid, deep_focus: true, started_at: new Date(Date.now() - 45 * 60000).toISOString(), ended_at: null, interruptions: 1 },
      ], { onConflict: "id", ignoreDuplicates: true });
      seedResults.push({ user: "anshulkaith", table: "focus_sessions", error: f1?.message });
    }

    // --- Priya Sharma (Designer) ---
    if (createdUserIds["priyasharma"]) {
      const uid = createdUserIds["priyasharma"];

      const { error: t2 } = await supabase.from("tasks").upsert([
        { user_id: uid, title: "Finalize onboarding flow mockups", priority: "P1", estimate: "4h", done: false },
        { user_id: uid, title: "Create icon set for dashboard v2", priority: "P2", estimate: "2h", done: false },
        { user_id: uid, title: "Update brand guidelines document", priority: "P2", estimate: "1h", done: true },
      ], { onConflict: "id", ignoreDuplicates: true });
      seedResults.push({ user: "priyasharma", table: "tasks", error: t2?.message });

      const { error: m2 } = await supabase.from("inbox_messages").upsert([
        { user_id: uid, sender: "Vikram (Analyst)", avatar_label: "V", message: "Can you design a data visualization component for the quarterly report?", priority: "P2", ai_summary: "Request for data viz component design", draft_reply: "Happy to help! I'll put together some concepts by Thursday.", status: "active" },
        { user_id: uid, sender: "Anshul (Eng)", avatar_label: "An", message: "The button hover states look off on dark mode, can you check?", priority: "P1", ai_summary: "Bug report on dark mode button states", draft_reply: "I'll investigate the dark mode styles and push a fix today.", status: "active" },
      ], { onConflict: "id", ignoreDuplicates: true });
      seedResults.push({ user: "priyasharma", table: "inbox_messages", error: m2?.message });

      const { error: f2 } = await supabase.from("focus_sessions").upsert([
        { user_id: uid, deep_focus: false, started_at: new Date(Date.now() - 20 * 60000).toISOString(), ended_at: null, interruptions: 3 },
      ], { onConflict: "id", ignoreDuplicates: true });
      seedResults.push({ user: "priyasharma", table: "focus_sessions", error: f2?.message });
    }

    // --- Vikram Singh (Analyst) ---
    if (createdUserIds["vikramsingh"]) {
      const uid = createdUserIds["vikramsingh"];

      const { error: t3 } = await supabase.from("tasks").upsert([
        { user_id: uid, title: "Compile Q1 revenue analysis report", priority: "P1", estimate: "5h", done: false },
        { user_id: uid, title: "Update KPI dashboard with March data", priority: "P2", estimate: "1h", done: false },
        { user_id: uid, title: "Review competitor pricing research", priority: "P2", estimate: "2h", done: true },
        { user_id: uid, title: "Prepare board presentation slides", priority: "P0", estimate: "3h", done: false },
      ], { onConflict: "id", ignoreDuplicates: true });
      seedResults.push({ user: "vikramsingh", table: "tasks", error: t3?.message });

      const { error: m3 } = await supabase.from("inbox_messages").upsert([
        { user_id: uid, sender: "Aaryan (Admin)", avatar_label: "A", message: "Need the revenue projections for the board meeting tomorrow", priority: "P0", ai_summary: "Urgent: Board meeting prep — revenue projections needed", draft_reply: "I'll have the projections ready by tonight. Working on final numbers now.", has_escalate: true, status: "active" },
        { user_id: uid, sender: "Priya (Design)", avatar_label: "P", message: "Can you share the user metrics data for the annual report infographic?", priority: "P2", ai_summary: "Data request for annual report visuals", draft_reply: "Sure, I'll export the user metrics spreadsheet and share it by EOD.", status: "active" },
      ], { onConflict: "id", ignoreDuplicates: true });
      seedResults.push({ user: "vikramsingh", table: "inbox_messages", error: m3?.message });

      const { error: f3 } = await supabase.from("focus_sessions").upsert([
        { user_id: uid, deep_focus: true, started_at: new Date(Date.now() - 90 * 60000).toISOString(), ended_at: null, interruptions: 0 },
      ], { onConflict: "id", ignoreDuplicates: true });
      seedResults.push({ user: "vikramsingh", table: "focus_sessions", error: f3?.message });
    }

    // --- Aaryan (Admin) - some seed inbox from team ---
    if (createdUserIds["aarurkar"]) {
      const uid = createdUserIds["aarurkar"];

      const { error: t4 } = await supabase.from("tasks").upsert([
        { user_id: uid, title: "Review team quarterly OKRs", priority: "P1", estimate: "2h", done: false },
        { user_id: uid, title: "Approve infrastructure budget proposal", priority: "P0", estimate: "1h", done: false },
        { user_id: uid, title: "Schedule 1:1s with new team members", priority: "P2", estimate: "30m", done: true },
      ], { onConflict: "id", ignoreDuplicates: true });
      seedResults.push({ user: "aarurkar", table: "tasks", error: t4?.message });

      const { error: m4 } = await supabase.from("inbox_messages").upsert([
        { user_id: uid, sender: "Anshul (Eng)", avatar_label: "An", message: "The staging deployment is ready for your sign-off", priority: "P1", ai_summary: "Deployment approval needed for staging environment", draft_reply: "Looking at it now. Will approve within the hour.", status: "active" },
        { user_id: uid, sender: "Vikram (Analyst)", avatar_label: "V", message: "Q1 numbers are looking strong — 23% above target. Want me to prepare a summary?", priority: "P2", ai_summary: "Positive Q1 performance update from analytics", draft_reply: "Great news! Yes, please prepare a summary for the team.", status: "active" },
        { user_id: uid, sender: "Priya (Design)", avatar_label: "P", message: "New brand refresh concepts are ready for review in the shared drive", priority: "P2", ai_summary: "Brand refresh design concepts available for review", draft_reply: "Excited to see these! I'll review them this afternoon.", status: "active" },
      ], { onConflict: "id", ignoreDuplicates: true });
      seedResults.push({ user: "aarurkar", table: "inbox_messages", error: m4?.message });
    }

    return new Response(JSON.stringify({ users: results, seed: seedResults }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
