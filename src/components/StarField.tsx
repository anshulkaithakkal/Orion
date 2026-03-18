import { useMemo, useState, useEffect, useCallback } from "react";

interface StarFieldProps {
  parallax?: boolean;
}

const StarField = ({ parallax = false }: StarFieldProps) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!parallax) return;
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      setOffset({
        x: ((e.clientX - cx) / cx) * 12,
        y: ((e.clientY - cy) / cy) * 8,
      });
    },
    [parallax]
  );

  useEffect(() => {
    if (!parallax) return;
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [parallax, handleMouseMove]);

  const stars = useMemo(() => {
    return Array.from({ length: 60 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      bottom: -(Math.random() * 20),
      duration: 15 + Math.random() * 25,
      delay: Math.random() * 20,
      alt: i % 3 === 0,
      size: 1 + Math.random() * 2,
      depth: 0.3 + Math.random() * 0.7, // parallax depth factor
    }));
  }, []);

  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none z-0 transition-transform duration-[120ms] ease-out"
      style={
        parallax
          ? { transform: `translate(${offset.x}px, ${offset.y}px)` }
          : undefined
      }
    >
      {stars.map((star) => (
        <div
          key={star.id}
          className={star.alt ? "star-particle-alt" : "star-particle"}
          style={{
            left: `${star.left}%`,
            bottom: `${star.bottom}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDuration: `${star.duration}s`,
            animationDelay: `${star.delay}s`,
            opacity: 0,
            ...(parallax
              ? {
                  transform: `translate(${offset.x * star.depth * 0.5}px, ${offset.y * star.depth * 0.5}px)`,
                  transition: "transform 120ms ease-out",
                }
              : {}),
          }}
        />
      ))}
    </div>
  );
};

export default StarField;
