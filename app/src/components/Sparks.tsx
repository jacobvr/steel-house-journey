import { useEffect, useRef } from 'react';

interface SparksProps {
  active: boolean;                    // true when laser phase is on
  getLaserHead: () => { x: number; y: number } | null;  // current head in viewport pixels
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  settled: boolean;
}

export function Sparks({ active, getLaserHead }: SparksProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(10, Math.floor(rect.width));

      // Force full visual viewport height on mobile so the "floor" is the true bottom of the screen,
      // not a partial/stuck height from the sticky container or browser chrome.
      let h = Math.max(10, Math.floor(rect.height));
      if (typeof window !== 'undefined') {
        const vv = window.visualViewport;
        const visualH = (vv ? vv.height : 0) || window.innerHeight || h;
        h = Math.max(h, Math.floor(visualH));
      }

      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      // Allow the canvas to be full screen height even if parent reports smaller
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      sizeRef.current = { w, h, dpr };
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('resize', resize);

    const spawnFromHead = (headX: number, headY: number) => {
      const count = 4 + Math.floor(Math.random() * 5);
      for (let i = 0; i < count; i++) {
        const side = Math.random() > 0.5 ? 1 : -1;
        const speed = 1.6 + Math.random() * 2.8;
        const angle = (Math.random() - 0.5) * 0.9; // mostly horizontal, slight vertical

        particlesRef.current.push({
          x: headX + (Math.random() - 0.5) * 6,
          y: headY + (Math.random() - 0.5) * 18, // emit along a short segment of the beam
          vx: Math.cos(angle) * speed * side * 0.9,
          vy: Math.sin(angle) * speed * 0.3 + 1.8 + Math.random() * 1.5,
          life: 3.5 + Math.random() * 3.5,
          maxLife: 3.5 + Math.random() * 3.5,
          size: 1.3 + Math.random() * 1.6,
          color: Math.random() > 0.6 ? '#fee2e2' : (Math.random() > 0.5 ? '#f87171' : '#ef4444'),
          settled: false,
        });
      }
    };

    const draw = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const { dpr } = sizeRef.current;
      const head = getLaserHead();

      // Emit only when laser is active and we have a head position
      if (active && head) {
        const px = head.x * dpr;
        const py = head.y * dpr;

        // Constant emission rate while the laser is on
        if (Math.random() < 0.85) {
          spawnFromHead(px, py);
        }
        if (Math.random() < 0.4) {
          spawnFromHead(px, py);
        }
      }

      const arr = particlesRef.current;
      for (let i = arr.length - 1; i >= 0; i--) {
        const p = arr[i];

        if (!p.settled) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.11;           // gravity
          p.vx *= 0.985;
          p.vy *= 0.995;
        } else {
          p.vx *= 0.92;
          p.y += p.vy * 0.3;      // very slow settling
        }

        // Collect / stick at bottom of viewport — use the forced full visual height so sparks land at the true bottom of the screen on mobile.
        const bottom = sizeRef.current.h - 6;
        if (p.y > bottom) {
          p.y = bottom;
          p.settled = true;
          p.vx *= 0.55;
          p.vy = 0;
          p.life -= 0.022;        // melt / disappear after a few seconds on the floor
        }

        p.life -= 0.009;          // natural lifetime

        if (p.life <= 0) {
          arr.splice(i, 1);
          continue;
        }

        const alpha = Math.max(0.03, p.life / p.maxLife);
        const r = Math.max(0.6, p.size * (p.settled ? 0.7 : 1) * (p.life / p.maxLife)) * dpr;

        ctx.save();
        ctx.globalAlpha = alpha * (p.settled ? 0.75 : 1);
        ctx.fillStyle = p.color;

        // Draw as small dot or short streak
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();

        // Streak when moving fast (before settling)
        if (!p.settled && (Math.abs(p.vx) + Math.abs(p.vy)) > 1.8) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.1 * dpr;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.55, p.y - p.vy * 0.55);
          ctx.stroke();
        }
        ctx.restore();
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active, getLaserHead]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 25,
        pointerEvents: 'none',
        mixBlendMode: 'screen',
        width: '100%',
        height: '100%',
      }}
    />
  );
}
