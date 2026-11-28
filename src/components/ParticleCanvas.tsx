import React, { useEffect, useRef } from 'react';

type ParticleTheme = 'snow-blue' | 'snow-gold' | 'snow-slowmo' | 'golden-embers' | 'hearth-sparks';

interface ParticleCanvasProps {
  theme: ParticleTheme;
  className?: string;
  intensity?: number; // 0.5 to 1.5
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  kind: 'snow' | 'magic';
  color: string;
}

export const ParticleCanvas: React.FC<ParticleCanvasProps> = ({
  theme,
  className = '',
  intensity = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];

    const isMobile = window.innerWidth < 768;
    const baseCount = isMobile ? 42 : 88;
    const count = Math.round(baseCount * intensity);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const makeParticle = (randomY = true): Particle => {
      const isSlowSnow = theme === 'snow-slowmo';
      const isSnow =
        isSlowSnow || ((theme === 'snow-blue' || theme === 'snow-gold') && Math.random() < 0.72);

      let color = '#ffffff';
      if (isSlowSnow) {
        color = Math.random() < 0.7 ? '#f8fafc' : '#dbeafe';
      } else if (!isSnow) {
        if (theme === 'snow-blue') {
          color = Math.random() < 0.6 ? '#7dd3fc' : '#bae6fd';
        } else if (theme === 'hearth-sparks') {
          color = Math.random() < 0.5 ? '#fb923c' : '#fde047';
        } else {
          color = Math.random() < 0.5 ? '#f5d061' : '#fef08a';
        }
      }

      return {
        x: Math.random() * (width || 400),
        y: randomY ? Math.random() * (height || 700) : isSnow ? -10 : (height || 700) + 10,
        r: isSlowSnow
          ? 1.0 + Math.random() * 2.3
          : isSnow
            ? 1.0 + Math.random() * 2.4
            : 1.2 + Math.random() * 2.5,
        vx: (Math.random() - 0.5) * (isSlowSnow ? 0.16 : isSnow ? 0.55 : 0.4),
        vy: isSlowSnow
          ? 0.14 + Math.random() * 0.24
          : isSnow
            ? 0.45 + Math.random() * 1.15
            : -(0.25 + Math.random() * 0.65),
        alpha: isSlowSnow ? 0.25 + Math.random() * 0.52 : 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        kind: isSnow ? 'snow' : 'magic',
        color,
      };
    };

    resize();
    particles = Array.from({ length: count }, () => makeParticle(true));

    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    let lastTime = 0;
    const isSlowTheme = theme === 'snow-slowmo';

    const render = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const time = t * 0.001;
      const dt = lastTime ? Math.min(2.5, ((t - lastTime) / 1000) * 60) : 1;
      lastTime = t;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const swayFreq = isSlowTheme ? 0.45 : 0.9;
        const swayAmp = isSlowTheme ? 0.12 : 0.25;
        p.x += (p.vx + Math.sin(time * swayFreq + p.phase) * swayAmp) * dt;
        p.y += p.vy * dt;

        if (p.kind === 'snow' && p.y > height + 12) {
          p.y = -10;
          p.x = Math.random() * width;
        } else if (p.kind === 'magic' && p.y < -12) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 10;
        if (p.x > width + 12) p.x = -10;

        const twinkle =
          p.kind === 'magic'
            ? p.alpha * (0.5 + 0.5 * Math.sin(time * 2.6 + p.phase))
            : p.alpha;

        ctx.save();
        ctx.globalAlpha = Math.max(0.08, twinkle);
        if (p.kind === 'magic') {
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.color;
        }
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [theme, intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
};
