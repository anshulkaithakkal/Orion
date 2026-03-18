import { useState, useEffect, useCallback } from "react";
import { Palette, Type, Monitor, Sparkles, RotateCcw } from "lucide-react";

interface OrionSettings {
  accentColor: string;
  fontSize: string;
  windowOpacity: string;
  clockFormat: string;
  starDensity: string;
  uiDensity: string;
  fontFamily: string;
  dockStyle: string;
}

const DEFAULT_SETTINGS: OrionSettings = {
  accentColor: "gold",
  fontSize: "default",
  windowOpacity: "default",
  clockFormat: "24h",
  starDensity: "normal",
  uiDensity: "comfortable",
  fontFamily: "default",
  dockStyle: "default",
};

const ACCENT_COLORS = [
  { id: "gold", label: "Orion Gold", hsl: "36 90% 55%", preview: "bg-[hsl(36_90%_55%)]" },
  { id: "blue", label: "Electric Blue", hsl: "213 77% 59%", preview: "bg-[hsl(213_77%_59%)]" },
  { id: "green", label: "Emerald", hsl: "160 84% 39%", preview: "bg-[hsl(160_84%_39%)]" },
  { id: "purple", label: "Nebula Purple", hsl: "270 60% 60%", preview: "bg-[hsl(270_60%_60%)]" },
  { id: "red", label: "Mars Red", hsl: "0 84% 60%", preview: "bg-[hsl(0_84%_60%)]" },
  { id: "cyan", label: "Cyan Pulse", hsl: "190 80% 50%", preview: "bg-[hsl(190_80%_50%)]" },
  { id: "pink", label: "Nova Pink", hsl: "330 80% 60%", preview: "bg-[hsl(330_80%_60%)]" },
  { id: "orange", label: "Solar Orange", hsl: "25 95% 55%", preview: "bg-[hsl(25_95%_55%)]" },
];

const FONT_OPTIONS = [
  { id: "default", label: "Default (Montserrat + Inter)" },
  { id: "mono", label: "Monospace (JetBrains Mono)" },
  { id: "system", label: "System UI" },
  { id: "serif", label: "Serif (Playfair Display)" },
];

const FONT_SIZE_OPTIONS = [
  { id: "compact", label: "Compact" },
  { id: "default", label: "Default" },
  { id: "large", label: "Large" },
];

const WINDOW_OPACITY_OPTIONS = [
  { id: "solid", label: "Solid" },
  { id: "default", label: "Default" },
  { id: "glass", label: "Glass" },
];

const STAR_DENSITY_OPTIONS = [
  { id: "none", label: "None" },
  { id: "sparse", label: "Sparse" },
  { id: "normal", label: "Normal" },
  { id: "dense", label: "Dense" },
];

const UI_DENSITY_OPTIONS = [
  { id: "compact", label: "Compact" },
  { id: "comfortable", label: "Comfortable" },
  { id: "spacious", label: "Spacious" },
];

const DOCK_STYLE_OPTIONS = [
  { id: "default", label: "Default" },
  { id: "minimal", label: "Minimal" },
  { id: "floating", label: "Floating" },
];

function loadSettings(): OrionSettings {
  try {
    const saved = localStorage.getItem("orion-settings");
    if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
  } catch {}
  return DEFAULT_SETTINGS;
}

function saveSettings(settings: OrionSettings) {
  localStorage.setItem("orion-settings", JSON.stringify(settings));
}

export function applySettings(settings?: OrionSettings) {
  const s = settings || loadSettings();
  const root = document.documentElement;

  // Accent color
  const accent = ACCENT_COLORS.find(c => c.id === s.accentColor);
  if (accent) {
    root.style.setProperty("--primary", accent.hsl);
    root.style.setProperty("--ring", accent.hsl);
    root.style.setProperty("--orion-gold", accent.hsl);
    root.style.setProperty("--orion-gold-glow", accent.hsl);
    root.style.setProperty("--sidebar-primary", accent.hsl);
    root.style.setProperty("--sidebar-ring", accent.hsl);
  }

  // Font size
  const sizeMap: Record<string, string> = { compact: "14px", default: "16px", large: "18px" };
  root.style.fontSize = sizeMap[s.fontSize] || "16px";

  // Font family
  const fontMap: Record<string, string> = {
    default: "",
    mono: "'JetBrains Mono', monospace",
    system: "system-ui, -apple-system, sans-serif",
    serif: "'Playfair Display', serif",
  };
  if (fontMap[s.fontFamily]) {
    root.style.setProperty("--font-override", fontMap[s.fontFamily]);
    document.body.style.fontFamily = fontMap[s.fontFamily];
  } else {
    root.style.removeProperty("--font-override");
    document.body.style.fontFamily = "";
  }
}

// Apply on load
if (typeof window !== "undefined") {
  applySettings();
}

const SettingsPanel = () => {
  const [settings, setSettings] = useState<OrionSettings>(loadSettings);

  const updateSetting = useCallback(<K extends keyof OrionSettings>(key: K, value: OrionSettings[K]) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      saveSettings(next);
      applySettings(next);
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    saveSettings(DEFAULT_SETTINGS);
    applySettings(DEFAULT_SETTINGS);
  }, []);

  return (
    <div className="space-y-6 pb-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-display font-bold text-foreground tracking-wide">Orion Settings</h2>
        </div>
        <button onClick={resetAll}
          className="flex items-center gap-1 px-2 py-1 rounded-md border border-steel-border text-[10px] text-muted-foreground hover:text-foreground hover:border-muted-foreground/40 transition-colors cursor-pointer">
          <RotateCcw className="w-3 h-3" /> Reset All
        </button>
      </div>

      {/* Accent Color */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Palette className="w-3.5 h-3.5 text-muted-foreground" />
          <h3 className="text-[10px] font-display font-semibold tracking-widest uppercase text-muted-foreground">Accent Color</h3>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {ACCENT_COLORS.map((color) => (
            <button key={color.id} onClick={() => updateSetting("accentColor", color.id)}
              className={`flex items-center gap-2 p-2 rounded-lg border transition-all cursor-pointer ${
                settings.accentColor === color.id
                  ? "border-primary/50 bg-primary/5"
                  : "border-steel-border hover:border-muted-foreground/30"
              }`}>
              <div className={`w-4 h-4 rounded-full ${color.preview} shrink-0`} />
              <span className="text-[10px] text-foreground/80 truncate">{color.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Font Family */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Type className="w-3.5 h-3.5 text-muted-foreground" />
          <h3 className="text-[10px] font-display font-semibold tracking-widest uppercase text-muted-foreground">Font</h3>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {FONT_OPTIONS.map((font) => (
            <button key={font.id} onClick={() => updateSetting("fontFamily", font.id)}
              className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                settings.fontFamily === font.id
                  ? "border-primary/50 bg-primary/5"
                  : "border-steel-border hover:border-muted-foreground/30"
              }`}>
              <span className="text-[10px] text-foreground/80">{font.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Font Size */}
      <section>
        <h3 className="text-[10px] font-display font-semibold tracking-widest uppercase text-muted-foreground mb-3">Font Size</h3>
        <div className="flex gap-2">
          {FONT_SIZE_OPTIONS.map((opt) => (
            <button key={opt.id} onClick={() => updateSetting("fontSize", opt.id)}
              className={`flex-1 py-2 rounded-lg border text-center text-[10px] transition-all cursor-pointer ${
                settings.fontSize === opt.id
                  ? "border-primary/50 bg-primary/5 text-foreground"
                  : "border-steel-border text-muted-foreground hover:border-muted-foreground/30"
              }`}>{opt.label}</button>
          ))}
        </div>
      </section>

      {/* Window Opacity */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Monitor className="w-3.5 h-3.5 text-muted-foreground" />
          <h3 className="text-[10px] font-display font-semibold tracking-widest uppercase text-muted-foreground">Window Style</h3>
        </div>
        <div className="flex gap-2">
          {WINDOW_OPACITY_OPTIONS.map((opt) => (
            <button key={opt.id} onClick={() => updateSetting("windowOpacity", opt.id)}
              className={`flex-1 py-2 rounded-lg border text-center text-[10px] transition-all cursor-pointer ${
                settings.windowOpacity === opt.id
                  ? "border-primary/50 bg-primary/5 text-foreground"
                  : "border-steel-border text-muted-foreground hover:border-muted-foreground/30"
              }`}>{opt.label}</button>
          ))}
        </div>
      </section>

      {/* Star Field Density */}
      <section>
        <h3 className="text-[10px] font-display font-semibold tracking-widest uppercase text-muted-foreground mb-3">Star Field</h3>
        <div className="flex gap-2">
          {STAR_DENSITY_OPTIONS.map((opt) => (
            <button key={opt.id} onClick={() => updateSetting("starDensity", opt.id)}
              className={`flex-1 py-2 rounded-lg border text-center text-[10px] transition-all cursor-pointer ${
                settings.starDensity === opt.id
                  ? "border-primary/50 bg-primary/5 text-foreground"
                  : "border-steel-border text-muted-foreground hover:border-muted-foreground/30"
              }`}>{opt.label}</button>
          ))}
        </div>
      </section>

      {/* UI Density */}
      <section>
        <h3 className="text-[10px] font-display font-semibold tracking-widest uppercase text-muted-foreground mb-3">UI Density</h3>
        <div className="flex gap-2">
          {UI_DENSITY_OPTIONS.map((opt) => (
            <button key={opt.id} onClick={() => updateSetting("uiDensity", opt.id)}
              className={`flex-1 py-2 rounded-lg border text-center text-[10px] transition-all cursor-pointer ${
                settings.uiDensity === opt.id
                  ? "border-primary/50 bg-primary/5 text-foreground"
                  : "border-steel-border text-muted-foreground hover:border-muted-foreground/30"
              }`}>{opt.label}</button>
          ))}
        </div>
      </section>

      {/* Clock Format */}
      <section>
        <h3 className="text-[10px] font-display font-semibold tracking-widest uppercase text-muted-foreground mb-3">Clock Format</h3>
        <div className="flex gap-2">
          <button onClick={() => updateSetting("clockFormat", "24h")}
            className={`flex-1 py-2 rounded-lg border text-center text-[10px] transition-all cursor-pointer ${
              settings.clockFormat === "24h" ? "border-primary/50 bg-primary/5 text-foreground" : "border-steel-border text-muted-foreground"
            }`}>24 Hour</button>
          <button onClick={() => updateSetting("clockFormat", "12h")}
            className={`flex-1 py-2 rounded-lg border text-center text-[10px] transition-all cursor-pointer ${
              settings.clockFormat === "12h" ? "border-primary/50 bg-primary/5 text-foreground" : "border-steel-border text-muted-foreground"
            }`}>12 Hour</button>
        </div>
      </section>

      {/* Dock Style */}
      <section>
        <h3 className="text-[10px] font-display font-semibold tracking-widest uppercase text-muted-foreground mb-3">Dock Style</h3>
        <div className="flex gap-2">
          {DOCK_STYLE_OPTIONS.map((opt) => (
            <button key={opt.id} onClick={() => updateSetting("dockStyle", opt.id)}
              className={`flex-1 py-2 rounded-lg border text-center text-[10px] transition-all cursor-pointer ${
                settings.dockStyle === opt.id
                  ? "border-primary/50 bg-primary/5 text-foreground"
                  : "border-steel-border text-muted-foreground hover:border-muted-foreground/30"
              }`}>{opt.label}</button>
          ))}
        </div>
      </section>
    </div>
  );
};

export default SettingsPanel;
