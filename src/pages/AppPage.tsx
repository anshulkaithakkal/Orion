import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import LoginPage from "@/components/auth/LoginPage";
import BootSequence from "@/components/BootSequence";
import DesktopShell from "@/components/DesktopShell";
import { WindowProvider } from "@/contexts/WindowContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { useAuth } from "@/contexts/AuthContext";

type AppMode = "login" | "booting" | "desktop";

const AppPage = () => {
  const navigate = useNavigate();
  const { profile, loading, signOut } = useAuth();

  // Skip boot if already booted this session (survives refresh)
  const alreadyBooted = sessionStorage.getItem("orion-booted") === "true";
  const [mode, setMode] = useState<AppMode>(alreadyBooted && profile ? "desktop" : "login");
  const [hasBooted, setHasBooted] = useState(alreadyBooted);

  // When profile loads, start boot (or skip if already booted)
  useEffect(() => {
    if (profile && !hasBooted && mode === "login") {
      setMode("booting");
    } else if (profile && hasBooted && mode === "login") {
      setMode("desktop");
    }
  }, [profile, hasBooted, mode]);

  // When user signs out, reset
  useEffect(() => {
    if (!profile && !loading && mode !== "login") {
      sessionStorage.removeItem("orion-booted");
      setHasBooted(false);
      setMode("login");
    }
  }, [profile, loading, mode]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground text-sm animate-pulse">Loading...</div>
      </div>
    );
  }

  if (mode === "login" && !profile) {
    return <LoginPage onDemoMode={() => navigate("/demo")} />;
  }

  if (mode === "booting" && profile) {
    return (
      <BootSequence
        userName={profile.display_name}
        onComplete={() => {
          setHasBooted(true);
          sessionStorage.setItem("orion-booted", "true");
          setMode("desktop");
        }}
      />
    );
  }

  if ((mode === "desktop" || hasBooted) && profile) {
    return (
      <WindowProvider>
        <NotificationProvider>
          <DesktopShell
            userName={profile.display_name}
            role={profile.role}
            onSignOut={async () => {
              sessionStorage.removeItem("orion-booted");
              await signOut();
              setHasBooted(false);
              setMode("login");
            }}
          />
        </NotificationProvider>
      </WindowProvider>
    );
  }

  // Fallback
  if (profile && mode === "login") {
    return (
      <BootSequence
        userName={profile.display_name}
        onComplete={() => {
          setHasBooted(true);
          sessionStorage.setItem("orion-booted", "true");
          setMode("desktop");
        }}
      />
    );
  }

  return null;
};

export default AppPage;
