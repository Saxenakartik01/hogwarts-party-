import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { WizardMusicButton } from './components/WizardMusicButton';
import { Chapter1Intro } from './components/Chapter1Intro';
import { Chapter2Hero } from './components/Chapter2Hero';
import { Chapter3Feast } from './components/Chapter3Feast';
import { Chapter4Rsvp } from './components/Chapter4Rsvp';
import {
  DesktopBackdrop,
  DesktopLeftStoryboard,
  DesktopRightGuide,
} from './components/DesktopStageBackdrop';
import { soundEngine } from './utils/soundEngine';

const PHONE_CHASSIS_HEIGHT = 836;
const PHONE_CHASSIS_WIDTH = 394;
const STAGE_FULL_WIDTH = 1120; // Left (310) + Phone (394) + Right (290) + Gaps (2 * 64 = 128) ~ 1122px

interface ViewportLayout {
  isDesktop: boolean;
  showSidebars: boolean;
  scale: number;
  stageWidth: number;
}

function measureViewport(): ViewportLayout {
  if (typeof window === 'undefined') {
    return {
      isDesktop: false,
      showSidebars: false,
      scale: 1,
      stageWidth: PHONE_CHASSIS_WIDTH,
    };
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isDesktop = vw >= 768;
  const showSidebars = vw >= 960;
  const stageWidth = showSidebars ? STAGE_FULL_WIDTH : PHONE_CHASSIS_WIDTH;

  if (!isDesktop) {
    return { isDesktop: false, showSidebars: false, scale: 1, stageWidth };
  }

  // Proportionally scale the entire 3-column stage so laptops and large desktops look identical
  const scaleY = (vh - 28) / PHONE_CHASSIS_HEIGHT;
  const scaleX = (vw - 32) / stageWidth;
  const scale = Math.min(1.04, Math.max(0.56, Math.min(scaleY, scaleX)));

  return { isDesktop, showSidebars, scale, stageWidth };
}

export function App() {
  const [heroOpened, setHeroOpened] = useState(false);
  const [activeChapter, setActiveChapter] = useState<string>('chapter-intro');
  const [viewport, setViewport] = useState<ViewportLayout>(measureViewport);
  const phoneScrollRef = useRef<HTMLDivElement | null>(null);

  // Track responsive mobile vs. proportionally scaled laptop/desktop stage
  useEffect(() => {
    const handleResize = () => {
      setViewport(measureViewport());
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Preload critical first-screen & desktop stage assets
  useEffect(() => {
    const preloadUrls = [
      '/images/hero-background.jpg',
      '/images/obj-hero-ghost.png',
      '/images/obj-broom-rider.png',
      '/images/desktop-stage-backdrop.jpg',
      '/images/marauders-map-bg.jpg',
      '/images/obj-hogwarts-express.png',
      '/images/obj-map-flying-car.png',
      '/images/ch4-rsvp-background.jpg',
      '/images/obj-sorting-hat.png',
      '/images/rsvp-parchment-card.png',
    ];
    preloadUrls.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Lock window scroll on desktop/laptop stage (inner phone container scrolls) or while intro covers mobile
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    if (viewport.isDesktop || !heroOpened) {
      root.style.overflowY = 'hidden';
      body.style.overflowY = 'hidden';
    } else {
      root.style.overflowY = '';
      body.style.overflowY = '';
    }

    return () => {
      root.style.overflowY = '';
      body.style.overflowY = '';
    };
  }, [heroOpened, viewport.isDesktop]);

  // Scroll-spy for flanking storyboard & active chapter panel
  useEffect(() => {
    if (!heroOpened) {
      setActiveChapter('chapter-intro');
      return;
    }

    const root = viewport.isDesktop ? phoneScrollRef.current : null;
    const sectionIds = ['chapter-hero', 'chapter-feast', 'chapter-rsvp'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveChapter(entry.target.id);
          }
        }
      },
      {
        root,
        rootMargin: '-35% 0px -35% 0px',
        threshold: 0.05,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [heroOpened, viewport.isDesktop]);

  const openHero = useCallback(() => {
    setHeroOpened(true);
    setActiveChapter('chapter-hero');
    soundEngine.startBackgroundMusic();
  }, []);

  const navigateTo = useCallback(
    (id: string) => {
      if (id === 'chapter-intro') {
        phoneScrollRef.current?.scrollTo({ top: 0 });
        window.scrollTo({ top: 0 });
        setHeroOpened(false);
        setActiveChapter('chapter-intro');
        return;
      }

      if (!heroOpened) {
        setHeroOpened(true);
        soundEngine.startBackgroundMusic();
      }
      setActiveChapter(id);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const el = document.getElementById(id);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      });
    },
    [heroOpened]
  );

  return (
    <div className="relative min-h-screen md:h-[100dvh] w-full bg-[#050914] text-[#f3e7cf] overflow-x-clip md:overflow-hidden md:flex md:items-center md:justify-center">
      {/* Desktop/Laptop Panoramic Winter Castle Backdrop (zero owls or candles) */}
      <DesktopBackdrop />

      {/* Proportionally Scaled Stage Wrapper so Laptop and Desktop View Look Identical */}
      <div
        className="relative z-10 w-full md:w-auto shrink-0"
        style={
          viewport.isDesktop
            ? {
                width: viewport.stageWidth * viewport.scale,
                height: PHONE_CHASSIS_HEIGHT * viewport.scale,
              }
            : undefined
        }
      >
        <div
          className={
            viewport.isDesktop
              ? 'flex items-center justify-center gap-14 origin-top-left'
              : 'w-full'
          }
          style={
            viewport.isDesktop
              ? {
                  width: viewport.stageWidth,
                  height: PHONE_CHASSIS_HEIGHT,
                  transform: `scale(${viewport.scale})`,
                }
              : undefined
          }
        >
          {/* Left Storyboard Navigation */}
          <DesktopLeftStoryboard activeChapter={activeChapter} onNavigate={navigateTo} />

          {/* Center Metallic Gold iPhone Chassis (Laptop/Desktop) / Native Flow (Mobile) */}
          <div className="relative w-full md:w-[394px] md:h-[836px] shrink-0">
            {/* Subtle Physical Hardware Side Buttons (desktop/laptop bezel only) */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute -left-[3px] top-[156px] w-[3px] h-7 rounded-l-sm bg-gradient-to-b from-[#f3da91] via-[#b8892f] to-[#8c6419]"
            />
            <div
              aria-hidden="true"
              className="hidden md:block absolute -left-[3px] top-[202px] w-[3px] h-12 rounded-l-sm bg-gradient-to-b from-[#f3da91] via-[#b8892f] to-[#8c6419]"
            />
            <div
              aria-hidden="true"
              className="hidden md:block absolute -left-[3px] top-[262px] w-[3px] h-12 rounded-l-sm bg-gradient-to-b from-[#f3da91] via-[#b8892f] to-[#8c6419]"
            />
            <div
              aria-hidden="true"
              className="hidden md:block absolute -right-[3px] top-[214px] w-[3px] h-16 rounded-r-sm bg-gradient-to-b from-[#f3da91] via-[#b8892f] to-[#8c6419]"
            />

            {/* Champagne-Gold Metallic Outer Rim */}
            <div className="w-full md:h-full md:rounded-[50px] md:p-[2.5px] md:bg-gradient-to-b md:from-[#f4dc96] md:via-[#b98b32] md:to-[#e5c158] md:shadow-[0_32px_100px_rgba(0,0,0,0.95),0_0_46px_rgba(212,175,55,0.22)]">
              {/* Inner Obsidian Glass Frame */}
              <div className="w-full md:h-full md:rounded-[47.5px] md:bg-[#040710] md:p-[7px] md:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
                {/* Active Screen Viewport (Clips fixed overlays to the rounded phone display) */}
                <div className="relative w-full md:h-full md:rounded-[40px] md:bg-[#050914] md:overflow-hidden md:[transform:translateZ(0)]">
                  {/* Top Dynamic Island Pill (desktop/laptop bezel only) */}
                  <div
                    className="hidden md:block absolute top-2.5 left-1/2 -translate-x-1/2 w-[92px] h-[22px] rounded-full bg-[#02040a] border border-white/10 shadow-[inset_0_1px_2px_rgba(255,255,255,0.08)] z-[60] pointer-events-none"
                    aria-hidden="true"
                  />

                  {/* Harry Potter–Themed Music Button */}
                  {heroOpened && <WizardMusicButton />}

                  {/* Intro Video Overlay on Hero */}
                  <AnimatePresence initial={false}>
                    {!heroOpened && <Chapter1Intro key="intro-cover" onOpenHero={openHero} />}
                  </AnimatePresence>

                  {/* Scrollable Inner Phone Viewport */}
                  <div
                    ref={phoneScrollRef}
                    data-phone-scroll="true"
                    className={`w-full md:h-full overflow-x-clip no-scrollbar ${
                      heroOpened ? 'md:overflow-y-auto' : 'md:overflow-y-hidden'
                    }`}
                  >
                    {/* Main Invitation Chapters */}
                    <main inert={!heroOpened || undefined}>
                      <Chapter2Hero isRevealed={heroOpened} />

                      <Chapter3Feast onProceedToRsvp={() => navigateTo('chapter-rsvp')} />

                      <Chapter4Rsvp />
                    </main>

                    {/* Credit */}
                    <footer
                      inert={!heroOpened || undefined}
                      className="relative bg-[#050914] py-4 px-4 text-center safe-pb"
                    >
                      <a
                        href="https://patrikastudio.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center min-h-[34px] px-4 py-1.5 rounded-xl bg-white/[0.06] backdrop-blur-md border border-[#d4af37]/35 shadow-[0_6px_18px_rgba(0,0,0,0.45)] font-display text-[10px] tracking-[0.18em] uppercase text-[#e5c158] hover:bg-white/[0.11] hover:border-[#e5c158]/65 hover:text-[#fff4cc] transition-all"
                      >
                        Designed by PatrilaStudio
                      </a>
                    </footer>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Active Chapter Details */}
          <DesktopRightGuide activeChapter={activeChapter} />
        </div>
      </div>
    </div>
  );
}

export default App;
