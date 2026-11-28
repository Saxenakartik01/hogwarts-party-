import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, ArrowUp, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { soundEngine } from '../utils/soundEngine';

export interface ChapterItem {
  id: string;
  label: string;
  shortLabel: string;
}

export const CHAPTERS: ChapterItem[] = [
  { id: 'chapter-intro', label: 'Intro', shortLabel: 'Intro' },
  { id: 'chapter-hero', label: 'Invitation', shortLabel: 'Invite' },
  { id: 'chapter-feast', label: 'Great Feast', shortLabel: 'Feast' },
  { id: 'chapter-rsvp', label: 'RSVP', shortLabel: 'RSVP' },
];

interface MagicalNavProps {
  activeChapter: string;
  onNavigate: (id: string) => void;
}

export const MagicalNav: React.FC<MagicalNavProps> = ({ activeChapter, onNavigate }) => {
  const [soundOn, setSoundOn] = useState(soundEngine.isEnabled());
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const unsub = soundEngine.subscribe(setSoundOn);
    const onScroll = () => {
      setShowTop(window.scrollY > window.innerHeight * 0.75);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      unsub();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const activeIndex = Math.max(
    0,
    CHAPTERS.findIndex((c) => c.id === activeChapter)
  );

  return (
    <>
      {/* Top Floating Magical Navigation Bar */}
      <header className="fixed top-0 inset-x-0 z-50 safe-pt px-3 sm:px-6 pointer-events-none">
        <div className="mx-auto max-w-5xl flex items-center justify-between gap-2 pointer-events-auto rounded-full bg-[#070d1d]/75 backdrop-blur-md border border-[#d4af37]/30 px-2.5 sm:px-4 py-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.6)]">
          {/* Brand Crest */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playChimes();
              onNavigate('chapter-hero');
            }}
            className="flex items-center gap-1.5 min-h-[44px] px-2 text-left focus:outline-none group"
            aria-label="Return to The Grand Invitation"
          >
            <Sparkles className="w-4 h-4 text-[#e5c158] group-hover:rotate-12 transition-transform shrink-0" />
            <span className="hidden md:inline font-display text-xs tracking-[0.18em] uppercase text-[#f3e7cf]">
              Hogwarts Gala
            </span>
          </button>

          {/* Chapter Links */}
          <nav aria-label="Chapters" className="flex items-center gap-0.5 sm:gap-2">
            {CHAPTERS.map((chap, idx) => {
              const isActive = chap.id === activeChapter;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playWhoosh();
                    onNavigate(chap.id);
                  }}
                  className={`relative min-h-[44px] px-2.5 sm:px-3.5 rounded-full font-display text-[11px] sm:text-xs tracking-[0.12em] uppercase transition-colors ${
                    isActive
                      ? 'text-[#fff4cc]'
                      : 'text-[#cbbca0]/75 hover:text-[#f3e7cf]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-x-1 inset-y-1.5 rounded-full bg-[#d4af37]/20 border border-[#d4af37]/50 shadow-[0_0_14px_rgba(212,175,55,0.28)]"
                    />
                  )}
                  <span className="relative z-10 sm:hidden">{chap.shortLabel}</span>
                  <span className="relative z-10 hidden sm:inline">{chap.label}</span>
                  <span className="sr-only">Chapter {idx + 1}</span>
                </button>
              );
            })}
          </nav>

          {/* Sound Toggle Button (>=44px touch target) */}
          <button
            type="button"
            onClick={() => soundEngine.toggle()}
            aria-label={soundOn ? 'Mute magical ambience' : 'Enable magical ambience and sound effects'}
            className={`min-h-[44px] min-w-[44px] px-2.5 sm:px-3 rounded-full flex items-center justify-center gap-1.5 border transition-all ${
              soundOn
                ? 'bg-[#d4af37]/20 border-[#e5c158]/60 text-[#fff4cc] shadow-[0_0_16px_rgba(212,175,55,0.3)]'
                : 'bg-white/5 border-white/15 text-[#cbbca0]/80 hover:text-[#f3e7cf]'
            }`}
          >
            {soundOn ? <Volume2 className="w-4 h-4 shrink-0" /> : <VolumeX className="w-4 h-4 shrink-0" />}
            <span className="hidden sm:inline font-display text-[10px] tracking-[0.15em] uppercase">
              {soundOn ? 'Sound On' : 'Sound'}
            </span>
          </button>
        </div>

        {/* Thin Gold Chapter Progress Bar */}
        <div className="mx-auto max-w-md mt-1.5 h-[2px] rounded-full bg-white/10 overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-[#7dd3fc] via-[#e5c158] to-[#c43428]"
            animate={{ width: `${((activeIndex + 1) / CHAPTERS.length) * 100}%` }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          />
        </div>
      </header>

      {/* Side Chapter Progress Dots (Desktop) */}
      <aside
        aria-label="Chapter progress"
        className="hidden lg:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-3"
      >
        {CHAPTERS.map((chap) => {
          const isActive = chap.id === activeChapter;
          return (
            <button
              key={chap.id}
              type="button"
              onClick={() => {
                soundEngine.playWhoosh();
                onNavigate(chap.id);
              }}
              className="group flex items-center gap-2.5 py-1 focus:outline-none"
            >
              <span
                className={`font-display text-[10px] tracking-[0.2em] uppercase transition-all ${
                  isActive
                    ? 'opacity-100 text-[#f2d57c] translate-x-0'
                    : 'opacity-0 group-hover:opacity-80 text-[#cbbca0] translate-x-2 group-hover:translate-x-0'
                }`}
              >
                {chap.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-3 h-3 bg-[#e5c158] shadow-[0_0_12px_rgba(229,193,88,0.9)] ring-2 ring-[#e5c158]/40'
                    : 'w-2 h-2 bg-white/30 group-hover:bg-[#e5c158]/70'
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* Back to Top Magical Button */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.9 }}
            type="button"
            onClick={() => {
              soundEngine.playWhoosh();
              onNavigate('chapter-hero');
            }}
            aria-label="Return to top of invitation"
            className="fixed bottom-5 right-4 sm:bottom-7 sm:right-6 z-40 min-h-[46px] min-w-[46px] px-3 rounded-full bg-[#091227]/85 backdrop-blur-md border border-[#d4af37]/50 text-[#f2d57c] shadow-[0_6px_24px_rgba(0,0,0,0.7),0_0_18px_rgba(212,175,55,0.25)] flex items-center justify-center gap-1.5 hover:scale-105 active:scale-95 transition-transform"
          >
            <ArrowUp className="w-4 h-4" />
            <span className="hidden sm:inline font-display text-[10px] tracking-[0.16em] uppercase">
              Top
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};
