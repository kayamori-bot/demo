"use client";

export function Confetti({ count = 60 }: { count?: number }) {
  const colors = [
    "#7c5cff",
    "#ec4899",
    "#22c55e",
    "#f59e0b",
    "#3b82f6",
    "#ef4444",
  ];
  const pieces = Array.from({ length: count }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 1.5,
    duration: 2.5 + Math.random() * 2,
    color: colors[i % colors.length],
    size: 8 + Math.random() * 8,
  }));

  return (
    <div className="pointer-events-none fixed inset-0 z-[100]">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            backgroundColor: p.color,
            width: `${p.size}px`,
            height: `${p.size * 1.4}px`,
          }}
        />
      ))}
    </div>
  );
}
