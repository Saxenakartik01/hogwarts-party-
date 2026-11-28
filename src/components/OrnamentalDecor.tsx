import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { HouseName } from '../utils/rsvpService';

export const OrnamentalDivider: React.FC<{ className?: string; tone?: 'gold' | 'ice' | 'ink' }> = ({
  className = '',
  tone = 'gold',
}) => {
  const stroke =
    tone === 'ice' ? '#9fdcff' : tone === 'ink' ? '#6a4c28' : '#d4af37';

  return (
    <svg
      viewBox="0 0 320 28"
      fill="none"
      aria-hidden="true"
      className={`mx-auto h-6 w-56 sm:w-72 ${className}`}
    >
      <path
        d="M12 14H124M196 14H308"
        stroke={stroke}
        strokeWidth="1"
        strokeOpacity="0.65"
      />
      <path
        d="M124 14C135 6 146 6 160 14C174 22 185 22 196 14C185 6 174 6 160 14C146 22 135 22 124 14Z"
        stroke={stroke}
        strokeWidth="1.2"
        fill="none"
      />
      <circle cx="160" cy="14" r="3.2" fill={stroke} />
      <path d="M160 3L162.4 9.5L169 12L162.4 14.5L160 21L157.6 14.5L151 12L157.6 9.5Z" fill={stroke} fillOpacity="0.85" />
      <circle cx="96" cy="14" r="1.8" fill={stroke} fillOpacity="0.7" />
      <circle cx="224" cy="14" r="1.8" fill={stroke} fillOpacity="0.7" />
    </svg>
  );
};

export const HouseCrest: React.FC<{ house: HouseName; className?: string }> = ({
  house,
  className = 'w-8 h-8',
}) => {
  const palette: Record<HouseName, { primary: string; secondary: string; symbol: string }> = {
    Gryffindor: { primary: '#7f1d1d', secondary: '#eab308', symbol: '🦁' },
    Slytherin: { primary: '#14532d', secondary: '#cbd5e1', symbol: '🐍' },
    Ravenclaw: { primary: '#1e3a8a', secondary: '#d97706', symbol: '🦅' },
    Hufflepuff: { primary: '#a16207', secondary: '#1c1917', symbol: '🦡' },
  };
  const { primary, secondary } = palette[house];

  return (
    <svg viewBox="0 0 48 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`crest-gold-${house}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f5de92" />
          <stop offset="50%" stopColor="#c5942d" />
          <stop offset="100%" stopColor="#7a5310" />
        </linearGradient>
      </defs>
      {/* Shield outline */}
      <path
        d="M24 3L43 9V27C43 39.5 34.5 48.5 24 53C13.5 48.5 5 39.5 5 27V9L24 3Z"
        fill={primary}
        stroke={`url(#crest-gold-${house})`}
        strokeWidth="2.8"
      />
      {/* Diagonal heraldic sash */}
      <path
        d="M9 14L39 36V42L9 20V14Z"
        fill={secondary}
        fillOpacity="0.32"
      />
      {/* Inner crest star / house emblem */}
      {house === 'Gryffindor' && (
        <path
          d="M24 15L28 23L36 24L30 30L31.5 38L24 34L16.5 38L18 30L12 24L20 23Z"
          fill="#facc15"
          stroke="#fef08a"
          strokeWidth="0.9"
        />
      )}
      {house === 'Slytherin' && (
        <path
          d="M26 15C20 15 18 19 21 22C24 25 29 25 28 30C27 34 21 36 18 39C23 40 31 37 32 30C33 23 26 22 25 19C24.5 17.5 26 16.5 29 17C28 15.5 27 15 26 15Z"
          fill="#e2e8f0"
          stroke="#94a3b8"
          strokeWidth="0.9"
        />
      )}
      {house === 'Ravenclaw' && (
        <path
          d="M24 14L27 21L36 22L28 28L31 38L24 32L17 38L20 28L12 22L21 21Z"
          fill="#fbbf24"
          stroke="#fde68a"
          strokeWidth="0.9"
        />
      )}
      {house === 'Hufflepuff' && (
        <path
          d="M17 20H31L33 29L24 38L15 29L17 20Z"
          fill="#fde047"
          stroke="#1c1917"
          strokeWidth="1.2"
        />
      )}
    </svg>
  );
};

export const WaxSeal: React.FC<{
  pressed?: boolean;
  className?: string;
  size?: number;
}> = ({ pressed = false, className = '', size = 84 }) => {
  return (
    <motion.div
      initial={false}
      animate={
        pressed
          ? { scale: [1.38, 0.92, 1], rotate: [-12, 4, 0] }
          : { scale: 1, rotate: 0 }
      }
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.6)]">
        <defs>
          <radialGradient id="wax-grad" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#c43428" />
            <stop offset="45%" stopColor="#8d1b13" />
            <stop offset="85%" stopColor="#580e09" />
            <stop offset="100%" stopColor="#3c0704" />
          </radialGradient>
        </defs>
        {/* Organic melted wax rim */}
        <path
          d="M60 8C73 7 82 13 92 18C101 23 111 33 110 47C110 58 114 69 108 81C103 91 96 102 83 107C72 111 61 114 48 110C37 107 24 103 17 91C11 80 6 69 10 56C13 44 10 32 19 22C28 13 45 9 60 8Z"
          fill="url(#wax-grad)"
        />
        {/* Inner stamped groove */}
        <circle
          cx="60"
          cy="60"
          r="38"
          fill="none"
          stroke="#490a06"
          strokeWidth="3.5"
        />
        <circle
          cx="60"
          cy="60"
          r="36"
          fill="none"
          stroke="#df5a4d"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        {/* Embossed Crest Star & Letter M */}
        <path
          d="M60 32L65 48L82 50L69 60L73 77L60 67L47 77L51 60L38 50L55 48Z"
          fill="#6f140d"
          stroke="#b83a2d"
          strokeWidth="1.2"
        />
        <text
          x="60"
          y="65"
          textAnchor="middle"
          fill="#f2c48d"
          fontSize="22"
          fontFamily="Cinzel, serif"
          fontWeight="700"
          opacity="0.88"
        >
          M
        </text>
      </svg>
    </motion.div>
  );
};

export const FeatherQuill: React.FC<{ isWriting?: boolean; className?: string }> = ({
  isWriting = false,
  className = '',
}) => {
  return (
    <motion.div
      animate={
        isWriting
          ? {
              rotate: [-4, 6, -3, 5, -2],
              x: [0, 5, -3, 6, 0],
              y: [0, -3, 2, -4, 0],
            }
          : { rotate: [0, -2, 0], y: [0, -3, 0] }
      }
      transition={
        isWriting
          ? { duration: 0.45, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
      }
      className={`pointer-events-none select-none ${className}`}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_8px_12px_rgba(0,0,0,0.45)]">
        <defs>
          <linearGradient id="quill-feather" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f5efe2" />
            <stop offset="55%" stopColor="#cbb898" />
            <stop offset="100%" stopColor="#6f5a3e" />
          </linearGradient>
          <linearGradient id="quill-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="60%" stopColor="#c8942d" />
            <stop offset="100%" stopColor="#6b4408" />
          </linearGradient>
        </defs>
        {/* Feather Plume */}
        <path
          d="M108 10C84 12 60 28 45 50C38 60 32 74 28 84L37 89C48 83 62 72 74 58C90 40 104 22 108 10Z"
          fill="url(#quill-feather)"
        />
        {/* Feather barbs cutouts */}
        <path
          d="M84 22L72 28M70 34L58 41M58 48L46 56"
          stroke="#3a2815"
          strokeWidth="1.1"
          strokeOpacity="0.4"
        />
        {/* Central shaft */}
        <path
          d="M106 12C82 36 56 64 26 94"
          stroke="#e8dcc4"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Gold Nib */}
        <path
          d="M28 88L14 108L33 95L28 88Z"
          fill="url(#quill-gold)"
        />
        <circle cx="14" cy="108" r="1.5" fill="#1e1308" />
      </svg>
    </motion.div>
  );
};

/**
 * Custom desktop-only Magical Wand Cursor with stardust trail.
 * Automatically disabled on touch devices / coarse pointers.
 */
export const MagicWandCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [clicking, setClicking] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }>>([]);

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;

    setEnabled(true);
    document.body.classList.add('wand-cursor-active');

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      if (Math.random() < 0.55) {
        sparksRef.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4 + 0.35,
          life: 1,
          color: Math.random() < 0.55 ? '#93c5fd' : '#facc15',
        });
      }
    };

    const onDown = (e: MouseEvent) => {
      setClicking(true);
      for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12;
        const speed = 1.4 + Math.random() * 2.2;
        sparksRef.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color: i % 2 === 0 ? '#bae6fd' : '#fde047',
        });
      }
    };

    const onUp = () => setClicking(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    return () => {
      document.body.classList.remove('wand-cursor-active');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const list = sparksRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const s = list[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.032;
        if (s.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.8 * s.life + 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[9998]"
      />
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[9999]"
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${clicking ? 0.88 : 1})`,
          transition: 'transform 60ms linear',
        }}
      >
        {/* Wand Tip Glow */}
        <div
          className="absolute -left-2 -top-2 w-4 h-4 rounded-full"
          style={{
            background: 'radial-gradient(circle, #ffffff 0%, #93c5fd 45%, transparent 75%)',
            boxShadow: '0 0 14px #7dd3fc, 0 0 24px rgba(250, 204, 21, 0.5)',
          }}
        />
        {/* Wooden Carved Wand */}
        <svg
          width="42"
          height="42"
          viewBox="0 0 42 42"
          className="-translate-x-0.5 -translate-y-0.5 drop-shadow-[0_3px_6px_rgba(0,0,0,0.7)]"
        >
          <defs>
            <linearGradient id="wand-wood" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d4b483" />
              <stop offset="40%" stopColor="#70421c" />
              <stop offset="100%" stopColor="#321a08" />
            </linearGradient>
          </defs>
          <path d="M2 2L28 28" stroke="url(#wand-wood)" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M26 26L38 38" stroke="#3c1e0b" strokeWidth="5.2" strokeLinecap="round" />
          <circle cx="2" cy="2" r="2.2" fill="#e0f2fe" />
        </svg>
      </div>
    </>
  );
};
