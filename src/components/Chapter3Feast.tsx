import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UtensilsCrossed,
  Wine,
  Sparkles,
  Music,
  ChevronDown,
  X,
} from 'lucide-react';
import { ParticleCanvas } from './ParticleCanvas';
import { CandleSceneBackdrop, CandleFlameSpot } from './CandleSceneBackdrop';
import { MaraudersMap } from './MaraudersMap';
import { soundEngine } from '../utils/soundEngine';

const GREAT_HALL_CANDLES: CandleFlameSpot[] = [
  { x: 111, y: 473, r: 24, delay: 0.2 },
  { x: 155, y: 486, r: 20, delay: 0.8 },
  { x: 255, y: 511, r: 18, delay: 1.3 },
  { x: 293, y: 519, r: 16, delay: 0.5 },
  { x: 438, y: 387, r: 16, delay: 0.4 },
  { x: 473, y: 257, r: 18, delay: 0.9 },
  { x: 473, y: 378, r: 17, delay: 1.6 },
  { x: 509, y: 384, r: 16, delay: 0.1 },
  { x: 426, y: 516, r: 18, delay: 1.1 },
  { x: 465, y: 506, r: 19, delay: 0.3 },
  { x: 518, y: 517, r: 18, delay: 1.4 },
  { x: 607, y: 535, r: 17, delay: 0.7 },
  { x: 654, y: 530, r: 17, delay: 1.2 },
  { x: 738, y: 529, r: 17, delay: 0.6 },
  { x: 832, y: 525, r: 18, delay: 1.5 },
  { x: 977, y: 512, r: 20, delay: 0.9 },
  { x: 1201, y: 506, r: 22, delay: 0.3 },
];

const BANQUET_VIGNETTE_CANDLES: CandleFlameSpot[] = [
  { x: 442, y: 217, r: 24, delay: 0.2 },
  { x: 474, y: 205, r: 24, delay: 0.9 },
  { x: 501, y: 167, r: 28, delay: 0.4 },
  { x: 552, y: 215, r: 24, delay: 1.3 },
  { x: 977, y: 109, r: 30, delay: 0.6 },
  { x: 1081, y: 44, r: 34, delay: 1.1 },
  { x: 1108, y: 120, r: 26, delay: 0.3 },
  { x: 1197, y: 94, r: 30, delay: 1.5 },
];

interface FeastCardData {
  id: string;
  courseLabel: string;
  title: string;
  subtitle: string;
  badge: string;
  icon: React.ReactNode;
  description: string;
  highlights: string[];
  magicalNote: string;
  surfaceGradient: string;
  accentColor: string;
}

const FEAST_CARDS: FeastCardData[] = [
  {
    id: 'welcome-feast',
    courseLabel: 'Course I',
    title: 'The Welcome Feast',
    subtitle: 'Golden Platters & Harvest Roasts',
    badge: '7:00 PM',
    icon: <UtensilsCrossed className="w-5 h-5 text-[#f7dc88]" />,
    description:
      'Long oak banquet tables gleam with self-refilling golden dishes prepared by the castle kitchens.',
    highlights: [
      'Herb-Roasted Pheasant & Honey-Glazed Root Vegetables',
      'Cauldron-Simmered Forest Mushroom & Truffle Velouté',
      'Yorkshire Popovers with Whipped Rosemary Butter',
      'Artisanal Vegetarian & Gluten-Free Harvest Galettes',
    ],
    magicalNote: 'Dishes appear upon the golden plates at the chime of the Head Table bell.',
    surfaceGradient:
      'linear-gradient(145deg, rgba(46, 14, 22, 0.88) 0%, rgba(14, 16, 34, 0.92) 55%, rgba(8, 11, 24, 0.95) 100%)',
    accentColor: 'rgba(229, 193, 88, 0.22)',
  },
  {
    id: 'butterbeer-elixirs',
    courseLabel: 'Course II',
    title: 'Butterbeer & Elixirs',
    subtitle: 'Warm Tankards & Sparkling Potions',
    badge: '7:30 PM',
    icon: <Wine className="w-5 h-5 text-[#f7dc88]" />,
    description:
      'Raise a frothy pewter tankard of spiced Hogsmeade Butterbeer or sample luminous botanical elixirs.',
    highlights: [
      'Classic Warm Butterbeer Topped with Spiced Butterscotch Foam',
      'Felix Felicis Sparkling Golden Elderflower Tonic (Non-Alcoholic)',
      'Mulled Pumpkin & Cinnamon Winter Cider',
      'Midnight Blackberry & Star Anise Elixir',
    ],
    magicalNote: 'Each goblet shimmers softly with edible starlight dust.',
    surfaceGradient:
      'linear-gradient(145deg, rgba(12, 38, 30, 0.88) 0%, rgba(10, 19, 32, 0.92) 55%, rgba(7, 11, 24, 0.95) 100%)',
    accentColor: 'rgba(74, 222, 128, 0.16)',
  },
  {
    id: 'enchanted-desserts',
    courseLabel: 'Course III',
    title: 'Enchanted Desserts',
    subtitle: 'Treacle Tarts & Sugar Quills',
    badge: '8:30 PM',
    icon: <Sparkles className="w-5 h-5 text-[#f7dc88]" />,
    description:
      'A towering display of Honeydukes confections, warm treacle tarts, and levitating sugar confections.',
    highlights: [
      'Warm Golden Treacle Tart with Clotted Vanilla Cream',
      'Chocolate Cauldron Mousse with Crackling Popping Sugar',
      'Spiced Berry Lattice Tartlets & Candied Violets',
      'Hand-Spun Sugar Quills & Peppermint Toads',
    ],
    magicalNote: 'Watch closely—certain pastries drift gently above their silver platters.',
    surfaceGradient:
      'linear-gradient(145deg, rgba(16, 28, 58, 0.88) 0%, rgba(11, 17, 38, 0.92) 55%, rgba(7, 10, 24, 0.95) 100%)',
    accentColor: 'rgba(125, 211, 252, 0.18)',
  },
  {
    id: 'spellbinding-music',
    courseLabel: 'Course IV',
    title: 'Spellbinding Music',
    subtitle: 'Enchanted Strings & Midnight Waltz',
    badge: '9:15 PM',
    icon: <Music className="w-5 h-5 text-[#f7dc88]" />,
    description:
      'Self-playing harps and a chamber ensemble fill the vaulted ceiling with timeless waltzes and winter carols.',
    highlights: [
      'Opening Celesta & Harp Overture under the Starry Ceiling',
      'The Yule Ball Grand Waltz on the Polished Flagstone Floor',
      'Midnight Weird Sisters Acoustic Encore',
      'Lantern-Lit Promenade beneath Starry Arches',
    ],
    magicalNote: 'Every note illuminates the enchanted stars overhead.',
    surfaceGradient:
      'linear-gradient(145deg, rgba(44, 30, 12, 0.88) 0%, rgba(17, 16, 30, 0.92) 55%, rgba(8, 10, 22, 0.95) 100%)',
    accentColor: 'rgba(251, 191, 36, 0.2)',
  },
];

/** Ornate gold corner filigree accent reused across banquet menu folios */
const CornerFiligree: React.FC = () => (
  <>
    {[
      'top-2 left-2',
      'top-2 right-2 -scale-x-100',
      'bottom-2 left-2 -scale-y-100',
      'bottom-2 right-2 -scale-x-100 -scale-y-100',
    ].map((posClass, i) => (
      <svg
        key={i}
        viewBox="0 0 28 28"
        aria-hidden="true"
        className={`pointer-events-none absolute ${posClass} w-5 h-5 text-[#e5c158]/55 group-hover:text-[#f7dc88]/90 transition-colors`}
      >
        <path
          d="M2 16V4C2 2.9 2.9 2 4 2H16M2 9C5.5 9 9 5.5 9 2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="5.5" cy="5.5" r="1.3" fill="currentColor" />
      </svg>
    ))}
  </>
);

interface Chapter3FeastProps {
  onProceedToRsvp: () => void;
}

export const Chapter3Feast: React.FC<Chapter3FeastProps> = ({ onProceedToRsvp }) => {
  const [selectedCard, setSelectedCard] = useState<FeastCardData | null>(null);

  useEffect(() => {
    if (!selectedCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCard(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCard]);

  const openCard = (card: FeastCardData) => {
    soundEngine.activateFromInteraction();
    soundEngine.playChimes();
    setSelectedCard(card);
  };

  return (
    <section
      id="chapter-feast"
      className="relative min-h-[100svh] md:min-h-[817px] w-full flex flex-col justify-between overflow-hidden pt-14 pb-10 px-4"
    >
      {/* Background: Grand Hall Vaulted Ceiling & Banquet Tables with Candle Flicker */}
      <div className="absolute inset-0 z-0">
        <CandleSceneBackdrop
          src="/images/ch3-great-hall.jpg"
          alt="Enormous Gothic Great Hall with starry vaulted ceiling, glowing tree, and long banquet tables"
          width={1248}
          height={832}
          candles={GREAT_HALL_CANDLES}
          className="w-full h-full"
        />
        {/* Warm atmospheric depth vignette for high contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,11,24,0.58) 0%, rgba(7,14,32,0.52) 40%, rgba(7,14,32,0.88) 72%, rgba(5,9,20,0.96) 100%)',
          }}
        />
      </div>

      {/* Golden Dust Particles */}
      <ParticleCanvas theme="golden-embers" className="z-10" intensity={0.9} />

      {/* Main Content Container */}
      <div className="relative z-20 mx-auto w-full max-w-md flex flex-col items-center">
        {/* Heading Block */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85 }}
          className="text-center max-w-sm mt-4"
        >
          <h2 className="font-display font-bold tracking-[0.06em] leading-[1.08] uppercase">
            <span className="block text-2xl text-gold-gradient">
              The Feast
            </span>
            <span className="block text-xl text-[#f7ebd2] mt-1">
              of a <span className="text-gold-gradient">Hundred Wonders</span>
            </span>
          </h2>

          <p className="mt-3 font-serif-body text-base text-[#ede0c4]/95 leading-relaxed">
            An evening of enchanting flavours, spellbinding music, and unforgettable memories.
          </p>
        </motion.div>

        {/* Interactive Marauder's Map of the Feast & Hogwarts Express Curved Path */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.8 }}
          className="mt-5 w-full"
        >
          <MaraudersMap
            onSelectCourse={(courseId) => {
              const target = FEAST_CARDS.find((c) => c.id === courseId);
              if (target) openCard(target);
            }}
          />
        </motion.div>

        {/* Banquet Close-up Vignette Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="group relative mt-5 w-full rounded-2xl overflow-hidden border border-[#d4af37]/45 bg-[#070d1d]/90 shadow-[0_20px_50px_rgba(0,0,0,0.75)] grid grid-cols-1 items-center"
        >
          <div className="h-44 overflow-hidden">
            <CandleSceneBackdrop
              src="/images/obj-feast-banquet.jpg"
              alt="Frothy golden Butterbeer tankards, roast feast, and berry tarts by lantern light"
              width={1248}
              height={832}
              candles={BANQUET_VIGNETTE_CANDLES}
              className="w-full h-full group-hover:scale-105 transition-transform duration-700"
            />
          </div>
          <div className="relative p-5 text-left">
            <p className="font-display text-[10px] tracking-[0.24em] uppercase text-[#e5c158] mb-1">
              From the Enchanted Kitchens
            </p>
            <h3 className="font-display font-bold text-xl text-[#fff4d6]">
              Warm Butterbeer &amp; Starlit Delicacies
            </h3>
            <p className="mt-2 font-serif-body text-base text-[#dfd1b5] leading-relaxed">
              From foaming butterscotch tankards to golden treacle tarts, every course is enchanted
              to stay piping warm beneath the starry vaulted ceiling.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onProceedToRsvp}
                className="btn-antique-plaque min-h-[46px] px-5 py-2 rounded-lg font-display font-bold text-xs tracking-[0.16em] uppercase inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Reserve Your Seat at the Table</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Animated Dinner Card Detail Scroll Modal */}
      <AnimatePresence>
        {selectedCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCard(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3.5 bg-black/75 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ type: 'spring', stiffness: 290, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              style={{ background: selectedCard.surfaceGradient }}
              className="group relative w-full max-w-[360px] max-h-[85%] overflow-y-auto no-scrollbar rounded-2xl border-2 border-[#d4af37]/75 shadow-[0_24px_80px_rgba(0,0,0,0.9)] p-5"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-xl border border-[#d4af37]/25"
              />
              <CornerFiligree />

              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                aria-label="Close menu details"
                className="absolute top-4 right-4 z-20 min-h-[44px] min-w-[44px] rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-[#f3e7cf] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative z-10 flex items-center gap-3.5 mb-2 pr-12">
                <span
                  className="w-11 h-11 rounded-full border border-[#e5c158]/60 flex items-center justify-center shrink-0"
                  style={{
                    background:
                      'radial-gradient(circle at 35% 30%, rgba(229,193,88,0.32), rgba(74,47,10,0.65))',
                  }}
                >
                  {selectedCard.icon}
                </span>
                <div>
                  <span className="font-display text-[10px] tracking-[0.24em] uppercase text-[#e5c158]">
                    {selectedCard.courseLabel} &bull; {selectedCard.badge} &bull; Great Hall
                  </span>
                  <h3 className="font-display font-bold text-2xl text-[#fff4d6]">
                    {selectedCard.title}
                  </h3>
                </div>
              </div>

              <p className="relative z-10 mt-4 font-serif-body text-lg text-[#e8dcc2] leading-relaxed">
                {selectedCard.description}
              </p>

              <ul className="relative z-10 mt-4 space-y-2.5">
                {selectedCard.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 font-serif-body text-base sm:text-lg text-[#f7ebd2]"
                  >
                    <Sparkles className="w-4 h-4 text-[#e5c158] shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="relative z-10 mt-5 rounded-xl bg-[#d4af37]/10 border border-[#d4af37]/30 p-3.5 font-serif-body italic text-base text-[#fde68a]">
                “{selectedCard.magicalNote}”
              </div>

              <div className="relative z-10 mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedCard(null)}
                  className="btn-antique-plaque min-h-[44px] px-5 py-2 rounded-lg font-display font-bold text-xs tracking-[0.16em] uppercase cursor-pointer"
                >
                  Close Scroll
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
