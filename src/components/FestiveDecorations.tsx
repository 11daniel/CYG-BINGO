import React, { useEffect, useRef } from 'react';

export const HollyCornerLeft: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 180 140"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Pine & olive twigs */}
    <path d="M12 124 C32 72, 74 36, 154 14" stroke="#5D6B3C" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M24 96 C40 68, 68 48, 118 32" stroke="#8C7A42" strokeWidth="1.8" strokeLinecap="round" />
    {/* Pine needles */}
    <g stroke="#3F6A34" strokeWidth="1.6" strokeLinecap="round">
      <path d="M148 16 L168 6 M148 16 L165 20 M148 16 L154 3" />
      <path d="M126 24 L144 10 M126 24 L142 29 M126 24 L128 8" />
      <path d="M104 33 L118 18 M104 33 L122 39" />
      <path d="M26 106 L8 96 M26 106 L12 122 M26 106 L34 128" />
      <path d="M18 118 L4 114 M18 118 L8 134" />
    </g>
    {/* Holly leaves */}
    <path
      d="M52 72 C40 54, 48 36, 68 38 C64 52, 74 58, 86 52 C82 68, 68 78, 52 72 Z"
      fill="#4D7C3E"
      stroke="#2F5224"
      strokeWidth="1.2"
    />
    <path
      d="M78 46 C76 26, 94 14, 112 22 C104 34, 110 44, 122 44 C110 56, 92 58, 78 46 Z"
      fill="#5C8D49"
      stroke="#2F5224"
      strokeWidth="1.2"
    />
    <path
      d="M36 96 C20 84, 18 64, 34 56 C38 70, 48 72, 58 64 C60 80, 50 96, 36 96 Z"
      fill="#3F6E33"
      stroke="#25441D"
      strokeWidth="1.2"
    />
    {/* Gold eucalyptus/olive accents */}
    <ellipse cx="94" cy="60" rx="11" ry="5" transform="rotate(-24 94 60)" fill="#B59B52" opacity="0.85" />
    <ellipse cx="64" cy="84" rx="10" ry="4.5" transform="rotate(18 64 84)" fill="#C5AB60" opacity="0.85" />
    <ellipse cx="132" cy="36" rx="9" ry="4" transform="rotate(-14 132 36)" fill="#B59B52" opacity="0.8" />
    {/* Red berries */}
    <circle cx="64" cy="64" r="5" fill="#C81D25" />
    <circle cx="55" cy="56" r="4.3" fill="#DC2626" />
    <circle cx="53" cy="68" r="4" fill="#991B1B" />
    <circle cx="110" cy="34" r="4.5" fill="#C81D25" />
    <circle cx="102" cy="27" r="3.8" fill="#EF4444" />
    <circle cx="34" cy="86" r="4.2" fill="#C81D25" />
    {/* Berry highlights */}
    <circle cx="62.5" cy="62.5" r="1.3" fill="#FCA5A5" />
    <circle cx="53.5" cy="54.5" r="1.1" fill="#FCA5A5" />
    <circle cx="108.5" cy="32.5" r="1.2" fill="#FCA5A5" />
  </svg>
);

export const HollyCornerRight: React.FC<{ className?: string }> = ({ className = '' }) => (
  <HollyCornerLeft className={`scale-x-[-1] ${className}`} />
);

export const GoldSnowflake: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
    <g stroke="#D9B95B" strokeWidth="2.1" strokeLinecap="round">
      <line x1="24" y1="4" x2="24" y2="44" />
      <line x1="6.7" y1="14" x2="41.3" y2="34" />
      <line x1="41.3" y1="14" x2="6.7" y2="34" />
      <path d="M19 9 L24 14 L29 9" />
      <path d="M19 39 L24 34 L29 39" />
      <path d="M10 19 L15 18 L14 13" />
      <path d="M34 35 L33 30 L38 29" />
      <path d="M34 13 L33 18 L38 19" />
      <path d="M10 29 L15 30 L14 35" />
    </g>
    <circle cx="24" cy="24" r="2.5" fill="#E6CA75" />
  </svg>
);

export const CygWatermark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 64 40" fill="none" aria-hidden="true" className={className}>
    <circle cx="18" cy="20" r="12" stroke="currentColor" strokeWidth="3.5" strokeDasharray="56 20" />
    <path d="M30 11 L37 21 L44 11 M37 21 L37 31" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    <path
      d="M58 14 A10 10 0 1 0 58 26 L58 20 L51 20"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface ConfettiCanvasProps {
  active: boolean;
}

export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = ({ active }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = ['#C81D25', '#4C7C2A', '#D4AF37', '#FDE047', '#FFFFFF', '#16A34A'];
    const particles = Array.from({ length: 110 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * window.innerHeight * 0.6,
      vx: (Math.random() - 0.5) * 4.2,
      vy: 2.5 + Math.random() * 4.5,
      size: 6 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: Math.random() > 0.35 ? 'rect' : 'circle',
    }));

    const startTime = performance.now();
    const duration = 4200;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const alpha = elapsed > duration - 900 ? Math.max(0, (duration - elapsed) / 900) : 1;
      ctx.globalAlpha = alpha;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.rot += p.vRot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
};
