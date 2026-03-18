import { useMemo } from "react";

const StarField = () => {
  const stars = useMemo(() => {
    return Array.from({ length: 60 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      bottom: -(Math.random() * 20),
      duration: 15 + Math.random() * 25,
      delay: Math.random() * 20,
      alt: i % 3 === 0,
      size: 1 + Math.random() * 2,
    }));
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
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
          }}
        />
      ))}
    </div>
  );
};

export default StarField;
