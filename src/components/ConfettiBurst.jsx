import { useEffect, useRef } from 'react';

const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#0284c7', '#38bdf8', '#93c5fd', '#ffffff'];

export function ConfettiBurst({ active, onDone }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);

    const pieces = Array.from({ length: 64 }, () => ({
      x: w / 2 + (Math.random() - 0.5) * 140,
      y: h * 0.34,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 10 - 3,
      size: Math.random() * 7 + 5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: 1,
    }));

    let rafId = 0;
    const start = performance.now();

    const frame = (now) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, w, h);
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.32;
        p.vx *= 0.99;
        p.rot += p.vr;
        if (elapsed > 1050) {
          p.alpha = Math.max(0, 1 - (elapsed - 1050) / 550);
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        ctx.restore();
      }
      if (elapsed < 1650) {
        rafId = requestAnimationFrame(frame);
      } else {
        onDone?.();
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [active, onDone]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 250,
        pointerEvents: 'none',
      }}
    />
  );
}
