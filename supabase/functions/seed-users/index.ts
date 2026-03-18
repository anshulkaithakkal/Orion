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
    ];

    const results = [];

    for (const user of users) {
      // Check if user already exists by trying to find profile
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("username")
        .eq("username", user.username)
        .maybeSingle();

      if (existingProfile) {
        results.push({ username: user.username, status: "already_exists" });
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
      }
    }

    return new Response(JSON.stringify({ results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
