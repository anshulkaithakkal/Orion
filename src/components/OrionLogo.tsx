const OrionLogo = () => {
  return (
    <div className="flex flex-col items-center gap-6">
      {/* Glow effect */}
      <div className="relative">
        <div
          className="absolute inset-0 blur-3xl rounded-full"
          style={{
            background: "radial-gradient(circle, hsl(36 90% 55% / 0.3) 0%, transparent 70%)",
            width: "200px",
            height: "200px",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            animation: "glow-pulse 4s ease-in-out infinite",
          }}
        />
        {/* Three dots - Orion's Belt */}
        <div className="relative flex items-center gap-3 py-4">
          <div className="w-3 h-3 rounded-full bg-primary shadow-[0_0_12px_hsl(36_90%_55%/0.8)]" />
          <div className="w-4 h-4 rounded-full bg-primary shadow-[0_0_16px_hsl(36_90%_55%/0.9)] -translate-y-2" />
          <div className="w-3 h-3 rounded-full bg-primary shadow-[0_0_12px_hsl(36_90%_55%/0.8)] -translate-y-4" />
        </div>
      </div>
      {/* Wordmark */}
      <h1 className="font-display font-bold text-5xl md:text-6xl tracking-[0.3em] text-foreground uppercase">
        ORION
      </h1>
    </div>
  );
};

export default OrionLogo;
