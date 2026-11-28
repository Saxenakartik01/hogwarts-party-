import React, { useEffect, useRef } from 'react';

interface SortingHatProps {
  className?: string;
  speaking?: boolean;
}

/**
 * Animated Sorting Hat with layered realistic leather movement across the tip,
 * brow creases, talking mouth fold, and stitched brim.
 */
export const SortingHat: React.FC<SortingHatProps> = ({
  className = 'w-[225px]',
  speaking = false,
}) => {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const browRef = useRef<HTMLDivElement | null>(null);
  const mouthRef = useRef<HTMLDivElement | null>(null);
  const brimRef = useRef<HTMLDivElement | null>(null);
  const speakingRef = useRef(speaking);
  speakingRef.current = speaking;

  useEffect(() => {
    let rafId: number;
    const start = performance.now();

    const animateHat = (now: number) => {
      const t = (now - start) * 0.001;
      const talkBoost = speakingRef.current ? 1 : 0;

      // Subtle living weight & posture shift anchored smoothly on the wooden stool
      if (bodyRef.current) {
        const lean = Math.sin(t * 0.55) * 1.4 + Math.sin(t * 1.35) * 0.45 * (1 + talkBoost * 1.5);
        const squashY = 1 + Math.sin(t * 0.9) * 0.014 + (talkBoost ? Math.sin(t * 14) * 0.025 : 0);
        const hopY = talkBoost ? Math.abs(Math.sin(t * 9)) * -4 : Math.sin(t * 0.9) * 1.2;
        bodyRef.current.style.transform = `translate3d(0, ${hopY.toFixed(2)}px, 0) rotate(${lean.toFixed(2)}deg) scaleY(${squashY.toFixed(4)})`;
      }

      // Expressive crooked spire tip nodding & glancing inquisitively
      if (tipRef.current) {
        const tipRot = Math.sin(t * 1.15) * 3.8 + Math.cos(t * 0.48) * 2.2 + (talkBoost ? Math.sin(t * 10) * 5.5 : 0);
        const tipSkew = Math.sin(t * 1.4) * 2.6;
        tipRef.current.style.transform = `rotate(${tipRot.toFixed(2)}deg) skewX(${tipSkew.toFixed(2)}deg)`;
      }

      // Brow / eye-crease leather furrow squint
      if (browRef.current) {
        const pulse = Math.pow(Math.max(0, Math.sin(t * 0.85)), 4);
        const browY = pulse * 2.4 + (talkBoost ? Math.sin(t * 12) * 2.2 : 0);
        const browScaleY = 1 - pulse * 0.04;
        browRef.current.style.transform = `translate3d(0, ${browY.toFixed(2)}px, 0) scaleY(${browScaleY.toFixed(4)})`;
      }

      // Lower leather fold flex mimicking talking speech cadence
      if (mouthRef.current) {
        const chatter = talkBoost
          ? Math.abs(Math.sin(t * 16)) * 0.095
          : Math.pow(Math.max(0, Math.sin(t * 1.3 + 0.7)), 6) * 0.045;
        const mouthScaleY = 1 + chatter;
        const mouthDrop = chatter * 18;
        mouthRef.current.style.transform = `translate3d(0, ${mouthDrop.toFixed(2)}px, 0) scaleY(${mouthScaleY.toFixed(4)})`;
      }

      // Stitched brim weight settle along stool surface
      if (brimRef.current) {
        const brimTilt = Math.sin(t * 0.75 + 0.5) * 0.9;
        const brimSkew = Math.cos(t * 1.05) * 1.4;
        brimRef.current.style.transform = `rotate(${brimTilt.toFixed(2)}deg) skewX(${brimSkew.toFixed(2)}deg)`;
      }

      rafId = requestAnimationFrame(animateHat);
    };

    rafId = requestAnimationFrame(animateHat);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const src = '/images/obj-sorting-hat.png';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none relative ${className}`}
      style={{ aspectRatio: '560 / 543' }}
    >
      {/* Grounded contact shadow anchoring the leather brim onto the oak stool */}
      <div
        className="absolute -bottom-1 inset-x-4 h-6 rounded-full blur-md opacity-85"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(4, 3, 2, 0.92) 0%, rgba(12, 7, 4, 0.55) 58%, transparent 82%)',
        }}
      />

      <div
        ref={bodyRef}
        className="relative w-full h-full will-change-transform"
        style={{ transformOrigin: '50% 90%' }}
      >
        {/* Base Hat Silhouette */}
        <img
          src={src}
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.8)] brightness-[0.95] contrast-[1.06]"
        />

        {/* Crooked Peak Tip Articulation */}
        <div
          ref={tipRef}
          className="absolute inset-0 w-full h-full will-change-transform"
          style={{
            transformOrigin: '54% 31%',
            WebkitMaskImage:
              'linear-gradient(180deg, #000 0%, #000 24%, transparent 36%)',
            maskImage:
              'linear-gradient(180deg, #000 0%, #000 24%, transparent 36%)',
          }}
        >
          <img src={src} alt="" draggable={false} className="w-full h-full object-contain" />
        </div>

        {/* Expressive Furrowed Brow Leather Crease */}
        <div
          ref={browRef}
          className="absolute inset-0 w-full h-full will-change-transform"
          style={{
            transformOrigin: '50% 44%',
            WebkitMaskImage:
              'linear-gradient(180deg, transparent 24%, #000 35%, #000 50%, transparent 60%)',
            maskImage:
              'linear-gradient(180deg, transparent 24%, #000 35%, #000 50%, transparent 60%)',
          }}
        >
          <img src={src} alt="" draggable={false} className="w-full h-full object-contain" />
        </div>

        {/* Living Mouth Leather Fold Flex */}
        <div
          ref={mouthRef}
          className="absolute inset-0 w-full h-full will-change-transform"
          style={{
            transformOrigin: '50% 62%',
            WebkitMaskImage:
              'linear-gradient(180deg, transparent 48%, #000 58%, #000 76%, transparent 86%)',
            maskImage:
              'linear-gradient(180deg, transparent 48%, #000 58%, #000 76%, transparent 86%)',
          }}
        >
          <img src={src} alt="" draggable={false} className="w-full h-full object-contain" />
        </div>

        {/* Lower Stitched Brim Sway */}
        <div
          ref={brimRef}
          className="absolute inset-0 w-full h-full will-change-transform"
          style={{
            transformOrigin: '50% 88%',
            WebkitMaskImage:
              'linear-gradient(180deg, transparent 72%, #000 84%, #000 100%)',
            maskImage:
              'linear-gradient(180deg, transparent 72%, #000 84%, #000 100%)',
          }}
        >
          <img src={src} alt="" draggable={false} className="w-full h-full object-contain" />
        </div>
      </div>
    </div>
  );
};

