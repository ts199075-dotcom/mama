import { useMemo } from 'react';

/**
 * Delicate ambient falling rose-pink petals & sparkles layered softly in the background
 * for a dreamy, celebratory birthday atmosphere without cluttering any content.
 */
export function FloatingPetals() {
  const petals = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(i * 5.7 + 3) % 98}%`,
        delay: `${(i * 1.35) % 14}s`,
        duration: `${13 + (i % 6) * 2.4}s`,
        size: 8 + (i % 4) * 3,
        color:
          i % 3 === 0
            ? 'rgba(249, 168, 212, 0.52)'
            : i % 3 === 1
            ? 'rgba(244, 114, 182, 0.44)'
            : 'rgba(245, 200, 130, 0.45)',
      })),
    []
  );

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none overflow-hidden"
    >
      {petals.map((p) => (
        <span
          key={p.id}
          className="absolute -top-6 animate-petal-drift"
          style={{
            left: p.left,
            width: p.size,
            height: p.size * 1.25,
            background: p.color,
            borderRadius: '60% 40% 70% 30% / 50% 60% 40% 50%',
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
}
