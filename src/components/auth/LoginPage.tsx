import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Shield, Loader2, ArrowLeft, Eye, EyeOff } from "lucide-react";

interface LoginPageProps {
  onDemoMode: () => void;
}

const LoginPage = ({ onDemoMode }: LoginPageProps) => {
  const { signIn } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;
    
    setLoading(true);
    setError(null);

    const { error: signInError } = await signIn(username.trim(), password);
    
    if (signInError) {
      setError("Invalid username or password");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <div className="relative mb-4">
            <div
              className="absolute inset-0 blur-2xl rounded-full"
              style={{
                background: "radial-gradient(circle, hsl(36 90% 55% / 0.2) 0%, transparent 70%)",
                width: "120px",
                height: "120px",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
              }}
            />
            <div className="relative flex items-center gap-2 py-3">
              <div className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_10px_hsl(var(--primary)/0.8)]" />
              <div className="w-3 h-3 rounded-full bg-primary shadow-[0_0_14px_hsl(var(--primary)/0.9)] -translate-y-1.5" />
              <div className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_10px_hsl(var(--primary)/0.8)] -translate-y-3" />
            </div>
          </div>
          <h1 className="font-display font-bold text-3xl tracking-[0.25em] text-foreground uppercase">
            ORION
          </h1>
          <p className="text-xs text-muted-foreground mt-2 tracking-wider">Workspace OS</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] text-muted-foreground font-display tracking-widest uppercase mb-2">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username..."
              autoComplete="username"
              className="w-full bg-surface border border-steel-border rounded-lg text-foreground text-sm py-2.5 px-4 placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/50 focus:shadow-[0_0_12px_hsl(var(--primary)/0.1)] transition-all duration-200"
            />
          </div>
          <div>
            <label className="block text-[10px] text-muted-foreground font-display tracking-widest uppercase mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                autoComplete="current-password"
                className="w-full bg-surface border border-steel-border rounded-lg text-foreground text-sm py-2.5 px-4 pr-10 placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/50 focus:shadow-[0_0_12px_hsl(var(--primary)/0.1)] transition-all duration-200"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-destructive/10 border border-destructive/20">
              <Shield className="w-3.5 h-3.5 text-destructive shrink-0" />
              <p className="text-xs text-destructive">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !username.trim() || !password.trim()}
            className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-display font-semibold text-sm tracking-widest uppercase hover:bg-primary/90 hover:shadow-[0_0_20px_hsl(var(--primary)/0.3)] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Authenticating...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Demo mode link */}
        <div className="mt-6 text-center">
          <button
            onClick={onDemoMode}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3 h-3" />
            Try Demo Instead
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
