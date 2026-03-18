const TypingIndicator = () => (
  <div className="flex items-center gap-3 py-8 justify-center">
    <div className="flex items-center gap-1">
      <span className="typing-dot w-1.5 h-1.5 rounded-full bg-primary" />
      <span className="typing-dot w-1.5 h-1.5 rounded-full bg-primary" />
      <span className="typing-dot w-1.5 h-1.5 rounded-full bg-primary" />
    </div>
    <span className="text-xs text-muted-foreground">Orion AI is generating...</span>
  </div>
);

export default TypingIndicator;
