import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';

const COLORS = ['#34d385', '#1f9d63', '#a7f3d0', '#fbbf24', '#f9fafb', '#60a5fa'];

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vr: number;
  color: string;
  wobble: number;
};

/** Two bursts of confetti from the bottom corners, then a slow fall. */
function useConfetti(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const pieces: Piece[] = [];
    function burst(fromLeft: boolean, count: number) {
      for (let i = 0; i < count; i++) {
        const angle = (fromLeft ? -60 : -120) + (Math.random() - 0.5) * 50;
        const speed = 11 + Math.random() * 9;
        const rad = (angle * Math.PI) / 180;
        pieces.push({
          x: fromLeft ? -10 : w + 10,
          y: h * 0.85,
          vx: Math.cos(rad) * speed,
          vy: Math.sin(rad) * speed,
          w: 6 + Math.random() * 6,
          h: 8 + Math.random() * 10,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          wobble: Math.random() * 10,
        });
      }
    }
    burst(true, 140);
    burst(false, 140);
    const second = window.setTimeout(() => {
      burst(true, 80);
      burst(false, 80);
    }, 700);

    let frame = 0;
    function tick() {
      ctx!.clearRect(0, 0, w, h);
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.vy += 0.28;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.wobble += 0.12;
        p.x += p.vx + Math.sin(p.wobble) * 0.6;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > h + 40) {
          pieces.splice(i, 1);
          continue;
        }
        ctx!.save();
        ctx!.translate(p.x, p.y);
        ctx!.rotate(p.rot);
        ctx!.scale(1, Math.cos(p.wobble));
        ctx!.fillStyle = p.color;
        ctx!.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx!.restore();
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(second);
      window.removeEventListener('resize', resize);
    };
  }, [canvasRef]);
}

function ordinal(n: number) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/** Shown once when one of the first paying customers completes their first payment. */
export function FoundingCelebration({
  number,
  of,
  planName,
  onClose,
}: {
  number: number;
  of: number;
  planName?: string | null;
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useConfetti(canvasRef);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[100] grid place-items-center p-5" role="dialog" aria-modal="true" aria-labelledby="founding-title">
      <motion.div
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
      />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card p-8 text-center shadow-2xl"
        data-testid="founding-celebration"
      >
        <p className="text-[12.5px] font-medium text-primary">Payment confirmed</p>

        <div className="relative mx-auto mt-6 grid h-28 w-28 place-items-center">
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full border-2 border-primary/40"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: [0.6, 1.25, 1], opacity: [0, 1, 1] }}
            transition={{ duration: 0.9, delay: 0.35 }}
          />
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full border border-primary/30"
            animate={{ scale: [1, 1.6], opacity: [0.6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: 1.1 }}
          />
          <motion.span
            className="text-[44px] font-semibold tracking-tight text-foreground"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.5 }}
          >
            #{number}
          </motion.span>
        </div>

        <h2 id="founding-title" className="mt-6 text-xl font-semibold tracking-tight">
          You're our {ordinal(number)} paying customer
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
          One of the first {of} to back MailVoidr. Thank you for believing in us this early
          {planName ? `. Your ${planName} plan is live.` : '.'}
        </p>

        <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[12px] font-medium text-primary">
          Founding customer · {number} of {of}
        </div>

        <button
          type="button"
          onClick={onClose}
          autoFocus
          className="mt-7 inline-flex h-10 w-full items-center justify-center rounded-md bg-primary text-[14px] font-medium text-primary-foreground hover:bg-primary/90"
        >
          Start sending
        </button>
      </motion.div>
    </div>,
    document.body,
  );
}
