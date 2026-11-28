import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

/**
 * Simple round Harry Potter–themed Play/Pause music button anchored at the bottom-right.
 * Appears only after the intro video ends and the hero page opens.
 */
export const WizardMusicButton: React.FC = () => {
  const [musicOn, setMusicOn] = useState(() => soundEngine.isEnabled());

  useEffect(() => {
    return soundEngine.subscribe(setMusicOn);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="fixed right-4 z-40"
      style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
    >
      <button
        type="button"
        onClick={() => {
          if (musicOn) {
            soundEngine.pauseMusic();
          } else {
            soundEngine.playMusic();
          }
        }}
        aria-pressed={musicOn}
        aria-label={musicOn ? 'Pause wizarding music' : 'Play wizarding music'}
        title={musicOn ? 'Pause Music' : 'Play Music'}
        className={`group relative w-12 h-12 min-h-[48px] min-w-[48px] rounded-full flex items-center justify-center border-2 transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f2d57c] ${
          musicOn
            ? 'border-[#f5de92] text-[#241304] shadow-[0_0_24px_rgba(229,193,88,0.55),0_8px_22px_rgba(0,0,0,0.75)] hover:scale-105 active:scale-95'
            : 'border-[#d4af37]/70 text-[#f2d57c] shadow-[0_8px_22px_rgba(0,0,0,0.75),0_0_14px_rgba(212,175,55,0.2)] hover:border-[#f5de92] hover:scale-105 active:scale-95'
        }`}
        style={{
          background: musicOn
            ? 'radial-gradient(circle at 35% 30%, #fff4c4 0%, #e5c158 48%, #9a6c1d 92%, #684208 100%)'
            : 'radial-gradient(circle at 35% 30%, #162344 0%, #091227 68%, #040814 100%)',
        }}
      >
        {/* Subtle engraved concentric wizarding ring + cardinal sparkles */}
        <svg
          viewBox="0 0 56 56"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <circle
            cx="28"
            cy="28"
            r="22"
            fill="none"
            stroke={musicOn ? '#5c3b09' : '#d4af37'}
            strokeOpacity={musicOn ? '0.35' : '0.35'}
            strokeWidth="0.9"
            strokeDasharray="2.5 2.5"
          />
          {/* Top & bottom tiny 4-point wizarding star accents */}
          <path
            d="M28 3.5L28.9 5.6L31 6.5L28.9 7.4L28 9.5L27.1 7.4L25 6.5L27.1 5.6Z"
            fill={musicOn ? '#6e450b' : '#f2d57c'}
            fillOpacity="0.85"
          />
          <path
            d="M28 46.5L28.9 48.6L31 49.5L28.9 50.4L28 52.5L27.1 50.4L25 49.5L27.1 48.6Z"
            fill={musicOn ? '#6e450b' : '#f2d57c'}
            fillOpacity="0.85"
          />
        </svg>

        {/* Soft breathing aura ring while playing */}
        {musicOn && (
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.18, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0 rounded-full border border-[#fde68a]"
          />
        )}

        {/* Play / Pause Icon */}
        {musicOn ? (
          <Pause className="relative z-10 w-5 h-5 fill-current" />
        ) : (
          <Play className="relative z-10 w-5 h-5 fill-current translate-x-[1px]" />
        )}
      </button>
    </motion.div>
  );
};
