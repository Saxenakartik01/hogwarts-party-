import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { TransparentAsset } from './TransparentAsset';
import { soundEngine } from '../utils/soundEngine';

interface FlyingBroomstickProps {
  className?: string;
  sizeClass?: string;
  intervalMs?: number;
  withSound?: boolean;
  active?: boolean;
}

export const FlyingBroomstick: React.FC<FlyingBroomstickProps> = ({
  className = '',
  sizeClass = 'w-28 sm:w-40',
  intervalMs = 11000,
  withSound = false,
  active = true,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const broomRef = useRef<HTMLDivElement | null>(null);
  const trailCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const container = containerRef.current;
    const broom = broomRef.current;
    const canvas = trailCanvasRef.current;
    if (!container || !broom || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number;
    let isFlying = false;
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      r: number;
    }> = [];

    const resize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const launchFlight = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;

      isFlying = true;
      if (withSound) soundEngine.playBroomFly();

      const startY = h * (0.16 + Math.random() * 0.22);
      const midY = startY - h * 0.08;
      const endY = startY + h * 0.05;

      gsap.killTweensOf(broom);
      gsap.set(broom, {
        x: -200,
        y: startY,
        rotation: -6,
        opacity: 0,
      });

      const tl = gsap.timeline({
        onComplete: () => {
          isFlying = false;
        },
      });

      tl.to(broom, {
        opacity: 0.95,
        duration: 0.35,
      })
        .to(
          broom,
          {
            x: w * 0.5,
            y: midY,
            rotation: -2,
            duration: 2.3,
            ease: 'sine.inOut',
          },
          0
        )
        .to(
          broom,
          {
            x: w + 220,
            y: endY,
            rotation: 4,
            duration: 2.2,
            ease: 'sine.inOut',
          },
          2.3
        )
        .to(
          broom,
          {
            opacity: 0,
            duration: 0.4,
          },
          4.1
        );
    };

    // Initial subtle flight shortly after mount, then periodic
    const initTimer = window.setTimeout(launchFlight, 2200);
    const intervalId = window.setInterval(launchFlight, intervalMs);

    const renderTrail = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (isFlying) {
        const bRect = broom.getBoundingClientRect();
        const cRect = container.getBoundingClientRect();
        // Trail emits from left bristle end of the broomstick
        const emitX = bRect.left - cRect.left + bRect.width * 0.14;
        const emitY = bRect.top - cRect.top + bRect.height * 0.5;

        if (emitX > -40 && emitX < canvas.width + 40) {
          for (let i = 0; i < 2; i++) {
            particles.push({
              x: emitX + (Math.random() - 0.5) * 10,
              y: emitY + (Math.random() - 0.5) * 10,
              vx: -1.4 - Math.random() * 1.4,
              vy: (Math.random() - 0.5) * 0.8,
              alpha: 0.95,
              r: 1.4 + Math.random() * 2.2,
            });
          }
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.025;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.alpha > 0.55 ? '#fef08a' : '#f59e0b';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#fbbf24';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(renderTrail);
    };

    rafId = requestAnimationFrame(renderTrail);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(intervalId);
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gsap.killTweensOf(broom);
    };
  }, [active, intervalMs, withSound]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <canvas ref={trailCanvasRef} className="absolute inset-0 w-full h-full" />
      <div ref={broomRef} className={`absolute top-0 left-0 opacity-0 ${sizeClass}`}>
        <TransparentAsset
          src="/images/obj-flying-broomstick.png"
          threshold={24}
          alt="Flying wizard broomstick"
          className="w-full h-auto drop-shadow-[0_6px_14px_rgba(251,191,36,0.3)]"
        />
      </div>
    </div>
  );
};
