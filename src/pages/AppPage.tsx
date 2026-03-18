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
  const [mode, setMode] = useState<AppMode>("login");
  const [hasBooted, setHasBooted] = useState(false);

  // When profile loads, start boot
  useEffect(() => {
    if (profile && !hasBooted && mode === "login") {
      setMode("booting");
    }
  }, [profile, hasBooted, mode]);

  // When user signs out, reset to login
  useEffect(() => {
    if (!profile && !loading && mode !== "login") {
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
          setMode("desktop");
        }}
      />
    );
  }

  if (mode === "desktop" && profile) {
    return (
      <WindowProvider>
        <NotificationProvider>
          <DesktopShell
            userName={profile.display_name}
            role={profile.role}
            onSignOut={async () => {
              await signOut();
              setHasBooted(false);
              setMode("login");
            }}
          />
        </NotificationProvider>
      </WindowProvider>
    );
  }

  // Fallback: profile exists but mode is login → trigger boot
  if (profile && mode === "login") {
    return (
      <BootSequence
        userName={profile.display_name}
        onComplete={() => {
          setHasBooted(true);
          setMode("desktop");
        }}
      />
    );
  }

  return null;
};

export default AppPage;
