import React, { useEffect, useRef } from 'react';

interface WraithGhostProps {
  className?: string;
  active?: boolean;
  horrorActive?: boolean;
}

/**
 * Animated hooded wraith/ghost with layered realistic cloth movement.
 * Positioned at the bottom-left facing right toward the castle.
 */
export const WraithGhost: React.FC<WraithGhostProps> = ({
  className = 'w-40 sm:w-56 md:w-64',
  active = true,
  horrorActive = false,
}) => {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const leftCloakRef = useRef<HTMLDivElement | null>(null);
  const rightSleeveRef = useRef<HTMLDivElement | null>(null);
  const lowerHemRef = useRef<HTMLDivElement | null>(null);
  const horrorRef = useRef(horrorActive);
  horrorRef.current = horrorActive;

  useEffect(() => {
    if (!active) return;
    let rafId: number;
    const start = performance.now();

    const animateCloth = (now: number) => {
      const t = (now - start) * 0.001;
      const isHorror = horrorRef.current;
      const speed = isHorror ? 2.6 : 1.0;
      const amp = isHorror ? 1.85 : 1.0;
      const wt = t * speed;

      // 1. Weightless hover & surge forward toward castle during horror burst
      if (bodyRef.current) {
        const hoverY = Math.sin(wt * 0.85) * 5.5 + (isHorror ? -14 : 0);
        const leanRot = (isHorror ? 3.4 : 1.0) + Math.sin(wt * 0.55) * (isHorror ? 2.2 : 1.1);
        const breath = (isHorror ? 1.16 : 1.0) + Math.sin(wt * 0.72) * 0.014;
        bodyRef.current.style.transform = `translate3d(${isHorror ? 10 : 0}px, ${hoverY.toFixed(2)}px, 0) rotate(${leanRot.toFixed(2)}deg) scale(${breath.toFixed(4)})`;
      }

      // 2. Trailing left cloak & smoke billowing in wind
      if (leftCloakRef.current) {
        const skew = (Math.sin(wt * 1.45) * 3.6 + Math.sin(wt * 2.55) * 1.3) * amp;
        const stretchX = 1 + Math.cos(wt * 1.25) * 0.045 * amp;
        const flapRot = Math.sin(wt * 1.15) * 2.1 * amp;
        const driftX = Math.sin(wt * 1.35) * -2.5 * amp;
        leftCloakRef.current.style.transform = `translate3d(${driftX.toFixed(2)}px, 0, 0) rotate(${flapRot.toFixed(2)}deg) skewX(${skew.toFixed(2)}deg) scaleX(${stretchX.toFixed(4)})`;
      }

      // 3. Extended right tattered sleeve waving toward the castle
      if (rightSleeveRef.current) {
        const sleeveRot = Math.cos(wt * 1.35 + 0.9) * 2.8 * amp;
        const sleeveSkewY = Math.sin(wt * 1.65 + 0.4) * 2.5 * amp;
        const reachX = Math.sin(wt * 1.1) * 2.6 * amp;
        rightSleeveRef.current.style.transform = `translate3d(${reachX.toFixed(2)}px, 0, 0) rotate(${sleeveRot.toFixed(2)}deg) skewY(${sleeveSkewY.toFixed(2)}deg)`;
      }

      // 4. Lower tattered robe hem swaying softly over misty shore
      if (lowerHemRef.current) {
        const hemSkew = (Math.sin(wt * 1.7 + 2.1) * 4.2 + Math.cos(wt * 2.9) * 1.1) * amp;
        const hemScaleY = 1 + Math.sin(wt * 1.25 + 1.0) * 0.032 * amp;
        lowerHemRef.current.style.transform = `skewX(${hemSkew.toFixed(2)}deg) scaleY(${hemScaleY.toFixed(4)})`;
      }

      rafId = requestAnimationFrame(animateCloth);
    };

    rafId = requestAnimationFrame(animateCloth);
    return () => cancelAnimationFrame(rafId);
  }, [active]);

  const src = '/images/obj-hero-ghost.png';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none relative transition-all duration-300 ${className}`}
      style={{
        aspectRatio: '197 / 256',
        filter: horrorActive
          ? 'drop-shadow(0 0 24px rgba(125, 211, 252, 0.75)) contrast(1.24) brightness(1.12)'
          : 'none',
      }}
    >
      {/* Subtle drifting cold ground mist under the robe hem */}
      <div
        className={`absolute -bottom-3 -left-6 right-0 h-16 rounded-full blur-xl animate-mist transition-opacity duration-300 ${
          horrorActive ? 'opacity-95' : 'opacity-70'
        }`}
        style={{
          background: horrorActive
            ? 'radial-gradient(ellipse at 45% 65%, rgba(125, 211, 252, 0.45) 0%, rgba(153, 27, 27, 0.25) 55%, transparent 80%)'
            : 'radial-gradient(ellipse at 45% 65%, rgba(148, 163, 184, 0.34) 0%, rgba(30, 58, 95, 0.16) 55%, transparent 80%)',
        }}
      />

      {/* Articulated Wraith Assembly */}
      <div
        ref={bodyRef}
        className="relative w-full h-full will-change-transform transition-transform duration-200"
      >
        {/* Core Hood, Upper Cloak & Skeletal Hand */}
        <img
          src={src}
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain opacity-95 drop-shadow-[0_12px_24px_rgba(0,0,0,0.75)]"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 68% 72% at 54% 44%, #000 58%, transparent 96%)',
            maskImage:
              'radial-gradient(ellipse 68% 72% at 54% 44%, #000 58%, transparent 96%)',
          }}
        />

        {/* Eerie Spectral Eye Glint Inside Hood During Horror Burst */}
        {horrorActive && (
          <div className="pointer-events-none absolute left-[61%] top-[19%] flex items-center gap-1.5 z-20">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-200 shadow-[0_0_10px_#bae6fd,0_0_18px_#38bdf8]" />
            <span className="w-1 h-1 rounded-full bg-cyan-200 shadow-[0_0_10px_#bae6fd,0_0_18px_#38bdf8]" />
          </div>
        )}

        {/* Trailing Left Billowing Shroud */}
        <div
          ref={leftCloakRef}
          className="absolute inset-0 w-full h-full will-change-transform"
          style={{
            transformOrigin: '48% 36%',
            WebkitMaskImage:
              'linear-gradient(90deg, #000 0%, #000 36%, transparent 56%)',
            maskImage:
              'linear-gradient(90deg, #000 0%, #000 36%, transparent 56%)',
          }}
        >
          <img
            src={src}
            alt=""
            draggable={false}
            className="w-full h-full object-contain opacity-90"
          />
        </div>

        {/* Extended Right Tattered Sleeve Facing Castle */}
        <div
          ref={rightSleeveRef}
          className="absolute inset-0 w-full h-full will-change-transform"
          style={{
            transformOrigin: '54% 40%',
            WebkitMaskImage:
              'radial-gradient(ellipse 46% 42% at 78% 48%, #000 42%, transparent 95%)',
            maskImage:
              'radial-gradient(ellipse 46% 42% at 78% 48%, #000 42%, transparent 95%)',
          }}
        >
          <img
            src={src}
            alt=""
            draggable={false}
            className="w-full h-full object-contain opacity-90"
          />
        </div>

        {/* Lower Tattered Hem Cloth Wave */}
        <div
          ref={lowerHemRef}
          className="absolute inset-0 w-full h-full will-change-transform"
          style={{
            transformOrigin: '50% 56%',
            WebkitMaskImage:
              'linear-gradient(180deg, transparent 48%, #000 66%, #000 92%, transparent 100%)',
            maskImage:
              'linear-gradient(180deg, transparent 48%, #000 66%, #000 92%, transparent 100%)',
          }}
        >
          <img
            src={src}
            alt=""
            draggable={false}
            className="w-full h-full object-contain opacity-90"
          />
        </div>
      </div>
    </div>
  );
};
