import React from 'react';
import { ArrowLeft, MousePointerClick } from 'lucide-react';
import { ParticleCanvas } from './ParticleCanvas';

export interface StoryboardStep {
  id: 'chapter-intro' | 'chapter-hero' | 'chapter-feast' | 'chapter-rsvp';
  num: string;
  title: string;
  subtitle: string;
  detailHeading: string;
  description: string;
  hint: string;
}

export const STORYBOARD_STEPS: StoryboardStep[] = [
  {
    id: 'chapter-intro',
    num: '01',
    title: 'THE INTRO',
    subtitle: 'Interactive Spell Portal',
    detailHeading: '(Interactive Portal)',
    description:
      'Tap-to-unveil arrival triggers the enchanted castle spell and transitions smoothly into the celebration.',
    hint: 'Tap anywhere on the screen to begin.',
  },
  {
    id: 'chapter-hero',
    num: '02',
    title: 'THE CASTLE',
    subtitle: 'A Magical Celebration',
    detailHeading: '(Moonlit Grounds)',
    description:
      'Snow drifts softly across the moonlit Gothic spires and misty lake. Beware the hooded wraith keeping watch below.',
    hint: 'Scroll inside the screen or tap "Don\'t Disturb".',
  },
  {
    id: 'chapter-feast',
    num: '03',
    title: 'DINNER NIGHT',
    subtitle: 'Great Hall Banquet',
    detailHeading: '(Banquet Celebration)',
    description:
      'Explore four illuminated banquet courses featuring warm Butterbeer, harvest roasts, enchanted sweets, and waltzes.',
    hint: 'Tap any course folio to unseal its menu.',
  },
  {
    id: 'chapter-rsvp',
    num: '04',
    title: 'RSVP FORM',
    subtitle: 'The Invitation',
    detailHeading: '(Seal Your Destiny)',
    description:
      'Select your Hogwarts house, guest count, and dietary notes upon the ancient deckled parchment scroll.',
    hint: 'Press Send By Owl to seal your invitation.',
  },
];

interface DesktopStagePanelsProps {
  activeChapter: string;
  onNavigate: (id: string) => void;
}

export const DesktopBackdrop: React.FC = () => (
  <div
    aria-hidden="true"
    className="hidden md:block fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#040814]"
  >
    {/* Full Panoramic Winter Castle Scene (zero owls, zero candles) */}
    <img
      src="/images/desktop-stage-backdrop.jpg"
      alt=""
      className="w-full h-full object-cover object-center select-none"
    />

    {/* Subtle edge & center atmospheric depth scrims for crisp UI legibility */}
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 68% 72% at 50% 50%, rgba(4, 8, 20, 0.25) 0%, rgba(4, 8, 20, 0.42) 60%, rgba(3, 6, 14, 0.65) 100%)',
      }}
    />

    {/* Gentle Slow-Motion Snowfall across the Desktop Stage */}
    <ParticleCanvas theme="snow-slowmo" className="z-10" intensity={0.4} />
  </div>
);

export const DesktopLeftStoryboard: React.FC<DesktopStagePanelsProps> = ({
  activeChapter,
  onNavigate,
}) => (
  <aside
    aria-label="Invitation Storyboard"
    className="hidden min-[960px]:flex relative z-20 flex-col justify-center w-[310px] shrink-0 text-left select-none py-6 px-4 rounded-2xl"
    style={{
      background:
        'radial-gradient(ellipse at 45% 50%, rgba(4, 8, 20, 0.68) 0%, rgba(4, 8, 20, 0.28) 65%, transparent 100%)',
    }}
  >
    <button
      type="button"
      onClick={() => onNavigate('chapter-intro')}
      className="inline-flex items-center gap-2 font-display text-[11px] tracking-[0.26em] uppercase text-[#d8cbb0]/85 hover:text-[#f7dc88] transition-colors mb-3 w-fit cursor-pointer"
    >
      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
      <span>Storyboard</span>
    </button>

    <h1 className="font-display font-normal text-[28px] leading-[1.15] tracking-[0.06em] uppercase text-[#f3d485] drop-shadow-[0_2px_14px_rgba(212,175,55,0.28)]">
      A Magical
      <br />
      Celebration
    </h1>

    <p className="mt-2 font-display text-[10.5px] tracking-[0.26em] uppercase text-[#e6c97a]/90">
      An Interactive Journey
    </p>

    {/* Ornamental Star Hairline Divider matching the showcase composition */}
    <div className="my-4 flex items-center gap-2.5 w-full" aria-hidden="true">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#d4af37]/55 to-[#f2d57c]/75" />
      <span className="text-[#f5de92] text-xs leading-none drop-shadow-[0_0_8px_rgba(245,222,146,0.85)]">
        &#10022;
      </span>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#d4af37]/55 to-[#f2d57c]/75" />
    </div>

    <nav aria-label="Chapters" className="flex flex-col">
      {STORYBOARD_STEPS.map((step, index) => {
        const isActive = step.id === activeChapter;
        const nextStep = STORYBOARD_STEPS[index + 1];
        const showBottomRule = !isActive && nextStep && nextStep.id !== activeChapter;
        return (
          <React.Fragment key={step.id}>
            <button
              type="button"
              onClick={() => onNavigate(step.id)}
              className={`w-full text-left px-4 py-3 rounded-[4px] transition-all duration-300 flex items-center justify-between gap-3 cursor-pointer ${
                isActive
                  ? 'border border-[#f2d57c]/85 bg-gradient-to-r from-[#c8962e]/26 via-[#8c6419]/16 to-[#081024]/55 shadow-[0_0_26px_rgba(212,175,55,0.28),inset_0_0_16px_rgba(212,175,55,0.14)] my-0.5'
                  : 'border border-transparent hover:bg-white/[0.04]'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <span
                  className={`font-display text-sm tracking-[0.1em] pt-0.5 shrink-0 ${
                    isActive ? 'text-[#f7dc88] font-semibold' : 'text-[#dcd0b6]/70'
                  }`}
                >
                  {step.num}
                </span>
                <div className="min-w-0">
                  <span
                    className={`block font-display text-[12.5px] tracking-[0.16em] uppercase truncate ${
                      isActive ? 'text-[#fff7df] font-semibold' : 'text-[#e3d6bc]/85'
                    }`}
                  >
                    {step.title}
                  </span>
                  <span className="block font-serif-body text-[13.5px] leading-snug text-[#cbbca0]/80 truncate">
                    {step.subtitle}
                  </span>
                </div>
              </div>

              {isActive && (
                <span
                  aria-hidden="true"
                  className="text-[#f7dc88] text-sm shrink-0 drop-shadow-[0_0_8px_rgba(247,220,136,0.9)]"
                >
                  &#10022;
                </span>
              )}
            </button>
            {showBottomRule && (
              <div
                aria-hidden="true"
                className="h-px mx-3 bg-gradient-to-r from-[#d4af37]/30 via-white/15 to-transparent"
              />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  </aside>
);

export const DesktopRightGuide: React.FC<{ activeChapter: string }> = ({
  activeChapter,
}) => {
  const step =
    STORYBOARD_STEPS.find((s) => s.id === activeChapter) ?? STORYBOARD_STEPS[0];

  return (
    <aside
      aria-label="Active Chapter Details"
      className="hidden min-[960px]:flex relative z-20 flex-col justify-center w-[290px] shrink-0 text-left select-none py-6 px-5 rounded-2xl"
      style={{
        background:
          'radial-gradient(ellipse at 45% 50%, rgba(4, 8, 20, 0.72) 0%, rgba(4, 8, 20, 0.34) 68%, transparent 100%)',
      }}
    >
      <span className="font-display font-normal text-[64px] leading-none tracking-[0.04em] text-[#e9c874] drop-shadow-[0_4px_20px_rgba(212,175,55,0.28)]">
        {step.num}
      </span>

      <h2 className="mt-3 font-display font-normal text-lg tracking-[0.18em] uppercase text-[#fff6dc]">
        {step.title}
      </h2>

      <p className="mt-0.5 font-serif-body text-base text-[#dcd0b6]/90">
        {step.detailHeading}
      </p>

      <p className="mt-5 font-serif-body text-[17px] leading-[1.52] text-[#efe4ce]/92">
        {step.description}
      </p>

      <div className="mt-5 inline-flex items-center gap-2.5 text-[14px] font-serif-body text-[#e9dec6]/88">
        <MousePointerClick
          aria-hidden="true"
          className="w-4 h-4 text-[#f2d57c] shrink-0"
        />
        <span>{step.hint}</span>
      </div>
    </aside>
  );
};
