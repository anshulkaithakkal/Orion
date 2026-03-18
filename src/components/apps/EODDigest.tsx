import { useState, useEffect, useRef, useCallback } from "react";
import { CheckCircle, Mail, Search, Target, Copy, X } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { useWindows } from "@/contexts/WindowContext";
import TypingIndicator from "@/components/ui/TypingIndicator";
import { useWindows } from "@/contexts/WindowContext";

const DIGEST_SECTIONS = [
  {
    icon: <CheckCircle className="w-3.5 h-3.5 text-success" />,
    title: "Tasks Completed",
    borderColor: "border-l-success",
    lines: [
      "Auth refactor edge cases resolved and pushed to staging.",
      "PR #247 reviewed and approved with 3 comments.",
    ],
  },
  {
    icon: <Mail className="w-3.5 h-3.5 text-secondary" />,
    title: "Messages Handled by Orion AI",
    borderColor: "border-l-secondary",
    lines: [
      "Responded to 6 messages on your behalf.",
      "Jake's status update request answered at 10:35 AM.",
      "Priya's design review queued for tomorrow morning.",
    ],
  },
  {
    icon: <Search className="w-3.5 h-3.5 text-warning" />,
    title: "Needs Your Review",
    borderColor: "border-l-warning",
    lines: [
      "1 item requires your attention before EOD.",
    ],
  },
  {
    icon: <Target className="w-3.5 h-3.5 text-primary" />,
    title: "Tomorrow's Suggested Focus",
    borderColor: "border-l-primary",
    lines: [
      "Resume: API documentation (est. 2 hours)",
      "Priority: Deploy auth refactor to production",
    ],
  },
];

const EODDigest = () => {
  const { user } = useUser();
  const { closeWindow } = useWindows();
  const [loading, setLoading] = useState(true);
  const [visibleWords, setVisibleWords] = useState(0);
  const [copied, setCopied] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Flatten all words for streaming
  const allWords = DIGEST_SECTIONS.flatMap((section) => [
    `__SECTION__${section.title}`,
    ...section.lines.flatMap((line) => line.split(" ")),
    "__BREAK__",
  ]);

  const totalWords = allWords.length;

  useEffect(() => {
    const loadTimer = setTimeout(() => {
      setLoading(false);
      intervalRef.current = setInterval(() => {
        setVisibleWords((prev) => {
          if (prev >= totalWords) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            return prev;
          }
          return prev + 1;
        });
      }, 60);
    }, 1800);

    return () => {
      clearTimeout(loadTimer);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [totalWords]);

  const handleCopy = useCallback(() => {
    const text = DIGEST_SECTIONS.map(
      (s) => `${s.title}\n${s.lines.join("\n")}`
    ).join("\n\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  const dateStr = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  // Render streamed content
  const renderContent = () => {
    let wordIndex = 0;
    return DIGEST_SECTIONS.map((section, si) => {
      // Section header token
      const headerVisible = wordIndex < visibleWords;
      wordIndex++;

      const renderedLines = section.lines.map((line) => {
        const words = line.split(" ");
        const lineWords = words.map((word) => {
          const visible = wordIndex < visibleWords;
          wordIndex++;
          return (
            <span
              key={wordIndex}
              className={`transition-opacity duration-150 ${visible ? "opacity-100" : "opacity-0"}`}
            >
              {word}{" "}
            </span>
          );
        });
        return lineWords;
      });

      // Break token
      wordIndex++;

      return (
        <div
          key={si}
          className={`border-l-2 ${section.borderColor} pl-3 py-2 transition-opacity duration-200 ${
            headerVisible ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="flex items-center gap-2 mb-1.5">
            {section.icon}
            <span className="text-xs font-semibold text-foreground">{section.title}</span>
          </div>
          <div className="space-y-1">
            {renderedLines.map((lineWords, li) => (
              <p key={li} className="text-xs text-foreground/80 leading-relaxed font-mono">
                {lineWords}
              </p>
            ))}
          </div>
        </div>
      );
    });
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-primary text-sm">✦</span>
          <h2 className="text-sm font-display font-bold text-foreground">Orion AI — Your Daily Digest</h2>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-[11px] text-muted-foreground">
            {user?.name || "User"} · {user?.role || "Engineer"}
          </p>
          <p className="text-[11px] text-muted-foreground">{dateStr}</p>
        </div>
      </div>

      {/* Content */}
      <div className="rounded-lg bg-[hsl(215_28%_7%)] border border-steel-border p-4 min-h-[200px]">
        {loading ? (
          <div className="flex items-center gap-3 py-8 justify-center">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs text-muted-foreground">Orion AI is writing your digest...</span>
          </div>
        ) : (
          <div className="space-y-4">{renderContent()}</div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={handleCopy}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-md border border-steel-border text-xs text-muted-foreground hover:text-foreground hover:border-muted-foreground/40 transition-colors cursor-pointer"
        >
          <Copy className="w-3 h-3" />
          {copied ? "Copied!" : "Copy to Clipboard"}
        </button>
        <button
          onClick={() => closeWindow("digest")}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-md bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <X className="w-3 h-3" />
          Close
        </button>
      </div>
    </div>
  );
};

export default EODDigest;
