import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ParticleCanvas } from './ParticleCanvas';
import { soundEngine } from '../utils/soundEngine';

interface Chapter1IntroProps {
  onOpenHero: () => void;
}

export const Chapter1Intro: React.FC<Chapter1IntroProps> = ({ onOpenHero }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const startedRef = useRef(false);
  const endedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const audio = audioRef.current;
    return () => {
      video?.pause();
      audio?.pause();
    };
  }, []);

  const finishIntro = () => {
    if (endedRef.current) return;
    endedRef.current = true;
    setIsExiting(true);
    onOpenHero();
  };

  const handleScreenTap = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    setIsPlaying(true);

    const video = videoRef.current;
    const audio = audioRef.current;

    // Unlock background music synchronously on user gesture so it plays automatically when video ends
    soundEngine.primeBackgroundMusic();

    // Play companion audio synchronously inside the tap gesture (plays once, no repeat)
    if (audio) {
      audio.currentTime = 0;
      audio.loop = false;
      audio.play().catch(() => {
        // Ignore if audio playback is blocked
      });
    }

    if (!video) {
      finishIntro();
      return;
    }

    // Start video on user tap/click; fall back to muted playback if unmuted play is blocked
    video.loop = false;
    video.muted = false;
    video.play().catch(() => {
      video.muted = true;
      video.play().catch(() => {
        finishIntro();
      });
    });
  };

  return (
    <motion.section
      id="chapter-intro"
      initial={false}
      animate={{ opacity: 1, scale: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
      }}
      className={`fixed inset-0 z-[35] min-h-[100svh] md:min-h-[817px] w-full flex flex-col items-center justify-between overflow-x-hidden overflow-y-auto pt-12 pb-8 px-4 bg-[#050914] ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Background Video (paused until user taps screen; opens Hero when ended) */}
      <div className="absolute inset-0 z-0 bg-[#050914]">
        <video
          ref={videoRef}
          src="/videos/intro-background.mp4#t=0.001"
          playsInline
          preload="auto"
          disablePictureInPicture
          onEnded={finishIntro}
          onError={finishIntro}
          aria-hidden="true"
          className="w-full h-full object-cover object-center pointer-events-none select-none"
        />
        <audio
          ref={audioRef}
          src="/audio/intro-expecto-patronum.mp3"
          preload="auto"
          aria-hidden="true"
        />

        {/* Subtle dark vignette for text contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(28, 72, 128, 0.14) 0%, rgba(5, 11, 26, 0.48) 65%, rgba(4, 8, 18, 0.85) 100%)',
          }}
        />
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#040814]/85 via-[#040814]/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050914] to-transparent" />
      </div>

      {/* Slow-Motion Snowfall */}
      <ParticleCanvas theme="snow-slowmo" className="z-10" intensity={1.15} />

      {/* Full-Screen Tap/Click Trigger (active before video starts) */}
      <button
        type="button"
        onClick={handleScreenTap}
        disabled={isPlaying}
        aria-label="Tap anywhere on screen to play intro video and open hero page"
        className={`absolute inset-0 z-[25] w-full h-full bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9fdcff]/75 ${
          isPlaying ? 'cursor-default' : 'cursor-pointer'
        }`}
      />

      {/* Intro Content (remains visible while video plays) */}
      <div className="relative z-30 pointer-events-none w-full max-w-sm mx-auto text-center mt-12">
        <h1 className="font-display font-bold tracking-[0.08em] leading-[1.08] uppercase">
          <span className="block text-2xl text-gold-gradient">
            An Extraordinary
          </span>
          <span className="block text-3xl text-icy-gradient mt-0.5">
            Invitation Awaits
          </span>
        </h1>

        <p className="mt-2.5 font-serif-body italic text-base text-[#dbeafe]/90 max-w-xs mx-auto">
          Tap anywhere to unveil the magic.
        </p>
      </div>

      <div className="relative z-30 pointer-events-none flex flex-col items-center gap-1.5 pb-1">
        <span className="font-display text-[10px] tracking-[0.25em] uppercase text-[#c9ebff]/85">
          Tap Anywhere on Screen
        </span>
      </div>
    </motion.section>
  );
};
