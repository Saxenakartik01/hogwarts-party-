import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ParticleCanvas } from './ParticleCanvas';
import { WraithGhost } from './WraithGhost';
import { soundEngine } from '../utils/soundEngine';

interface Chapter2HeroProps {
  isRevealed?: boolean;
}

export const Chapter2Hero: React.FC<Chapter2HeroProps> = ({
  isRevealed = true,
}) => {
  const [horrorActive, setHorrorActive] = useState(false);
  const horrorTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (horrorTimerRef.current) {
        window.clearTimeout(horrorTimerRef.current);
      }
    };
  }, []);

  const handleGhostClick = () => {
    if (!isRevealed || horrorActive) return;
    setHorrorActive(true);
    soundEngine.playGhostHorror();

    if (horrorTimerRef.current) {
      window.clearTimeout(horrorTimerRef.current);
    }
    horrorTimerRef.current = window.setTimeout(() => {
      setHorrorActive(false);
      horrorTimerRef.current = null;
    }, 1600);
  };

  return (
    <section
      id="chapter-hero"
      className="relative min-h-[100svh] md:min-h-[817px] w-full flex flex-col items-center justify-start overflow-hidden pt-16 pb-8 px-4"
    >
      {/* Background: Snow-Covered Castle with Slow Cinematic Zoom & Brief Horror Tremor */}
      <motion.div
        animate={
          horrorActive
            ? {
                x: [0, -7, 7, -5, 5, -3, 2, 0],
                y: [0, 4, -4, 3, -3, 2, -1, 0],
                scale: [1, 1.035, 1.02, 1],
              }
            : { x: 0, y: 0, scale: 1 }
        }
        transition={{ duration: 0.75, ease: 'easeOut' }}
        className="absolute inset-0 z-0 overflow-hidden"
      >
        <img
          src="/images/hero-background.jpg"
          alt="Snow-covered Gothic wizarding castle illuminated under a glowing full moon and stormy night clouds above a misty lake"
          className="w-full h-full object-cover object-center animate-ken-burns"
        />

        {/* Animated Emerald & Gold Aurora Shimmer Layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 inset-x-0 h-[55%] animate-aurora mix-blend-screen"
          style={{
            background:
              'radial-gradient(ellipse 65% 42% at 28% 35%, rgba(74, 222, 128, 0.24) 0%, rgba(250, 204, 21, 0.14) 45%, transparent 72%)',
          }}
        />

        {/* Atmospheric Drifting Valley Mist */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 inset-x-0 h-[42%] animate-mist"
          style={{
            background:
              'radial-gradient(ellipse 90% 60% at 50% 90%, rgba(186, 230, 253, 0.18) 0%, rgba(15, 23, 42, 0.45) 65%, transparent 100%)',
          }}
        />

        {/* Soft Top Gradient for Headline Readability */}
        <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-[#040916]/90 via-[#050b1c]/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050914] to-transparent" />
      </motion.div>

      {/* Slow-Motion Snowfall */}
      <ParticleCanvas theme="snow-slowmo" className="z-10" intensity={1.15} />

      {/* Small Flying Wizard on Broomstick Climbing Diagonally Left-to-Right Below Headline */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: isRevealed ? 1 : 0 }}
        transition={{ duration: 0.9, delay: isRevealed ? 0.3 : 0 }}
        className="pointer-events-none absolute inset-x-0 top-[34%] h-20 z-[16] overflow-visible"
      >
        <div
          className={`absolute top-0 w-[54px] ${
            isRevealed ? 'animate-broom-cruise' : '-left-24 opacity-0'
          }`}
        >
          {/* Warm Ember Spark Glow on Broom Tail */}
          <span
            className="pointer-events-none absolute -left-1.5 bottom-[20%] w-5 h-2.5 rounded-full bg-amber-400/45 blur-[4px]"
          />
          <img
            src="/images/obj-broom-rider.png"
            alt=""
            draggable={false}
            className="relative z-10 w-full h-auto select-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.75)] brightness-[0.94] contrast-[1.06]"
          />
        </div>
      </motion.div>

      {/* Interactive Hooded Ghost at Bottom-Left Facing Castle */}
      <motion.button
        type="button"
        onClick={handleGhostClick}
        aria-label="Don't Disturb — awaken the hooded wraith"
        initial={false}
        animate={isRevealed ? { opacity: 0.96, x: 0 } : { opacity: 0, x: -16 }}
        transition={{ duration: 0.85, delay: isRevealed ? 0.2 : 0, ease: [0.22, 1, 0.36, 1] }}
        className="group absolute bottom-4 left-2 z-[25] flex flex-col items-center cursor-pointer bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/60 rounded-xl"
      >
        <WraithGhost
          active={isRevealed}
          horrorActive={horrorActive}
          className="w-40 transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span
          className={`relative z-20 -mt-5 inline-flex items-center px-2.5 py-[1px] rounded-full border font-decorative text-[8px] tracking-[0.16em] uppercase shadow-[0_4px_14px_rgba(0,0,0,0.85)] transition-colors ${
            horrorActive
              ? 'bg-[#1a070b]/90 border-sky-300/70 text-sky-100'
              : 'bg-[#060c1b]/85 border-[#d4af37]/45 text-[#f2d57c] group-hover:border-[#f5de92] group-hover:text-[#fff4cc]'
          }`}
        >
          Don&apos;t Disturb
        </span>
      </motion.button>

      {/* Hero Headline */}
      <motion.div
        initial={false}
        animate={isRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        transition={{
          duration: 0.75,
          delay: isRevealed ? 0.15 : 0,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative z-20 w-full max-w-sm mx-auto text-center mt-2"
      >
        <h2 className="font-display font-bold tracking-[0.06em] leading-[1.1] uppercase">
          <span className="block text-lg text-[#f7ebd2]">
            The
          </span>
          <span className="block text-[26px] text-gold-gradient mt-0.5">
            Magical Celebration
          </span>
          <span className="block text-[22px] text-gold-gradient mt-0.5">
            Awaits
          </span>
        </h2>
      </motion.div>

      {/* 1.5-Second Horror Overlay on Ghost Click */}
      <AnimatePresence>
        {horrorActive && (
          <motion.div
            key="ghost-horror-overlay"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35 } }}
            className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
          >
            {/* Closing pitch-dark crimson/void dread vignette */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.94, 0.78, 0.88, 0] }}
              transition={{ duration: 1.55, times: [0, 0.14, 0.45, 0.72, 1], ease: 'easeInOut' }}
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 20% 78%, rgba(12, 24, 38, 0.35) 0%, rgba(45, 8, 12, 0.55) 45%, rgba(2, 4, 10, 0.96) 85%)',
              }}
            />

            {/* Chilling storm-lightning spectral flash */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.52, 0.06, 0.36, 0] }}
              transition={{ duration: 1.1, times: [0, 0.1, 0.35, 0.58, 1], ease: 'easeOut' }}
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 22% 72%, rgba(186, 230, 253, 0.8) 0%, rgba(56, 189, 248, 0.25) 35%, transparent 72%)',
              }}
            />

            {/* Expanding spectral shadow mist surge from bottom-left */}
            <motion.div
              initial={{ opacity: 0, scale: 0.75 }}
              animate={{ opacity: [0, 0.85, 0], scale: [0.75, 1.38] }}
              transition={{ duration: 1.45, ease: 'easeOut' }}
              className="absolute -bottom-24 -left-24 w-[460px] h-[460px] rounded-full blur-2xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(2, 6, 16, 0.92) 0%, rgba(30, 58, 95, 0.45) 48%, transparent 75%)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
