import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Feather, Loader2, X } from 'lucide-react';
import { ParticleCanvas } from './ParticleCanvas';
import { CandleSceneBackdrop, CandleFlameSpot } from './CandleSceneBackdrop';
import { WaxSeal } from './OrnamentalDecor';
import { SortingHat } from './SortingHat';

const RSVP_HALL_CANDLES: CandleFlameSpot[] = [
  { x: 19, y: 458, r: 30, delay: 0.1 },
  { x: 104, y: 486, r: 26, delay: 0.7 },
  { x: 107, y: 551, r: 18, delay: 1.2 },
  { x: 128, y: 555, r: 16, delay: 0.4 },
  { x: 195, y: 557, r: 17, delay: 0.9 },
  { x: 207, y: 552, r: 19, delay: 1.5 },
  { x: 562, y: 554, r: 19, delay: 0.3 },
  { x: 574, y: 556, r: 17, delay: 1.1 },
  { x: 652, y: 551, r: 18, delay: 0.6 },
  { x: 659, y: 486, r: 26, delay: 1.4 },
  { x: 669, y: 555, r: 16, delay: 0.2 },
  { x: 744, y: 461, r: 30, delay: 0.8 },
];
import {
  AttendanceStatus,
  RsvpPayload,
  RsvpRecord,
  getSavedRsvps,
  submitRsvp,
  validateRsvp,
} from '../utils/rsvpService';
import { soundEngine } from '../utils/soundEngine';

/** Symmetrical floral filigree framing [ SEND RSVP ] */
const ButtonFlourish: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
  <svg
    viewBox="0 0 36 22"
    fill="none"
    aria-hidden="true"
    className={`w-7 h-4 text-[#b99652]/80 shrink-0 ${flip ? '-scale-x-100' : ''}`}
  >
    <path
      d="M34 11H14C9 11 7 6 10 4C12 3 14 5 12 7M14 11C9 11 7 16 10 18C12 19 14 17 12 15M8 11H3"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinecap="round"
    />
    <circle cx="2.5" cy="11" r="1" fill="currentColor" />
  </svg>
);

export const Chapter4Rsvp: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const hatContainerRef = useRef<HTMLDivElement | null>(null);
  const speakingTimerRef = useRef<number | null>(null);
  const thankYouShowTimerRef = useRef<number | null>(null);
  const thankYouTimerRef = useRef<number | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [isCardOpen, setIsCardOpen] = useState(false);
  const [hatLifted, setHatLifted] = useState(false);
  const [hatSpeaking, setHatSpeaking] = useState(false);
  const [hatThankYou, setHatThankYou] = useState(false);

  const [form, setForm] = useState<RsvpPayload>({
    guest_name: '',
    house: 'Gryffindor',
    attendance: 'attending',
    guest_count: 0,
    dietary_preferences: '',
    special_message: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [phase, setPhase] = useState<'form' | 'sealing' | 'confirmed'>('form');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedRecord, setConfirmedRecord] = useState<RsvpRecord | null>(null);
  const [ledgerCount, setLedgerCount] = useState<number>(0);

  useEffect(() => {
    setLedgerCount(getSavedRsvps().length);
    return () => {
      if (speakingTimerRef.current) {
        window.clearTimeout(speakingTimerRef.current);
      }
      if (thankYouShowTimerRef.current) {
        window.clearTimeout(thankYouShowTimerRef.current);
      }
      if (thankYouTimerRef.current) {
        window.clearTimeout(thankYouTimerRef.current);
      }
      if (openTimerRef.current) {
        window.clearTimeout(openTimerRef.current);
      }
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Reveal Sorting Hat smoothly on scroll into Chapter IV
  useEffect(() => {
    const section = sectionRef.current;
    const hatBox = hatContainerRef.current;
    if (!section || !hatBox) return;

    gsap.set(hatBox, {
      scale: 0.92,
      opacity: 0,
      y: 16,
      transformOrigin: 'center bottom',
    });

    const scrollContainer = section.closest('[data-phone-scroll]') as HTMLElement | null;
    const isNestedScroll =
      scrollContainer &&
      ['auto', 'scroll'].includes(window.getComputedStyle(scrollContainer).overflowY);

    let revealed = false;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !revealed) {
            revealed = true;
            gsap.to(hatBox, {
              scale: 1,
              opacity: 1,
              y: 0,
              duration: 0.85,
              ease: 'power3.out',
            });
            observer.disconnect();
          }
        });
      },
      {
        root: isNestedScroll ? scrollContainer : null,
        threshold: 0.16,
      }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const closeRsvpCard = () => {
    setIsCardOpen(false);
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setHatLifted(false);
      closeTimerRef.current = null;
    }, 220);
  };

  // Close RSVP card modal on Escape
  useEffect(() => {
    if (!isCardOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRsvpCard();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCardOpen]);

  const handleHatClick = () => {
    if (hatLifted || isCardOpen) return;

    soundEngine.activateFromInteraction();
    soundEngine.playChimes();

    if (thankYouShowTimerRef.current) {
      window.clearTimeout(thankYouShowTimerRef.current);
      thankYouShowTimerRef.current = null;
    }
    if (thankYouTimerRef.current) {
      window.clearTimeout(thankYouTimerRef.current);
      thankYouTimerRef.current = null;
    }
    setHatThankYou(false);

    // Beat 1: Cap lifts upward opening a glowing gap above the stool
    setHatLifted(true);
    setHatSpeaking(true);

    if (speakingTimerRef.current) {
      window.clearTimeout(speakingTimerRef.current);
    }
    speakingTimerRef.current = window.setTimeout(() => {
      setHatSpeaking(false);
      speakingTimerRef.current = null;
    }, 850);

    // Beat 2: Parchment card emerges upward/forward from inside the lifted cap
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
    }
    openTimerRef.current = window.setTimeout(() => {
      soundEngine.playParchmentUnfold();
      setIsCardOpen(true);
      openTimerRef.current = null;
    }, 360);
  };

  const updateField = <K extends keyof RsvpPayload>(key: K, value: RsvpPayload[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setSubmitError(null);
    soundEngine.playQuillScratch();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || phase !== 'form') return;

    soundEngine.activateFromInteraction();

    const errors = validateRsvp(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError(Object.values(errors)[0]);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const saved = await submitRsvp(form);
      setConfirmedRecord(saved);
      setLedgerCount(getSavedRsvps().length);
      setSubmitting(false);
      setPhase('confirmed');

      soundEngine.playWaxSeal();
      closeRsvpCard();

      if (speakingTimerRef.current) {
        window.clearTimeout(speakingTimerRef.current);
      }
      if (thankYouShowTimerRef.current) {
        window.clearTimeout(thankYouShowTimerRef.current);
      }
      if (thankYouTimerRef.current) {
        window.clearTimeout(thankYouTimerRef.current);
      }

      setHatSpeaking(true);
      soundEngine.speakThankYou();

      // Reveal "Thank You" speech bubble right as the cap settles back onto the stool
      thankYouShowTimerRef.current = window.setTimeout(() => {
        setHatThankYou(true);
        thankYouShowTimerRef.current = null;
      }, 240);

      speakingTimerRef.current = window.setTimeout(() => {
        setHatSpeaking(false);
        speakingTimerRef.current = null;
      }, 2400);

      thankYouTimerRef.current = window.setTimeout(() => {
        setHatThankYou(false);
        thankYouTimerRef.current = null;
      }, 3400);
    } catch (err) {
      setSubmitting(false);
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to dispatch Owl Post. Please verify your reply.'
      );
    }
  };

  const handleSendAnother = () => {
    soundEngine.playParchmentUnfold();
    setForm({
      guest_name: '',
      house: 'Gryffindor',
      attendance: 'attending',
      guest_count: 0,
      dietary_preferences: '',
      special_message: '',
    });
    setFieldErrors({});
    setSubmitError(null);
    setConfirmedRecord(null);
    setPhase('form');
  };

  return (
    <section
      id="chapter-rsvp"
      ref={sectionRef}
      className="relative min-h-[100svh] md:min-h-[817px] w-full flex flex-col items-center justify-start overflow-hidden pt-16 pb-10 px-4"
    >
      {/* Background: Enchanted Great Hall Night Ceiling & Sorting Stool with Flickering Candles */}
      <div className="absolute inset-0 z-0">
        <CandleSceneBackdrop
          src="/images/ch4-rsvp-background.jpg"
          alt="Enchanted Great Hall with starry night ceiling, Gothic arched blue window, candlelit oak tables, and wooden sorting stool"
          width={763}
          height={1024}
          candles={RSVP_HALL_CANDLES}
          className="w-full h-full"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[360px] sm:w-[540px] h-72 rounded-full blur-2xl animate-hearth mix-blend-screen"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(251, 146, 60, 0.28) 0%, rgba(217, 119, 6, 0.12) 48%, transparent 75%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,8,16,0.72) 0%, rgba(8,11,20,0.25) 45%, rgba(5,8,16,0.68) 100%)',
          }}
        />
      </div>

      {/* Floating Ember Sparks */}
      <ParticleCanvas theme="hearth-sparks" className="z-10" intensity={0.75} />

      {/* Header Over Enchanted Night Ceiling */}
      <div className="relative z-20 w-full max-w-sm mx-auto text-center pointer-events-none mt-3">
        <h2 className="font-display font-bold text-2xl tracking-[0.06em] uppercase text-gold-gradient">
          Seal Your Destiny
        </h2>
      </div>

      {/* Living Animated Sorting Hat Seated Directly on the Oak Stool (Lifts Up to Reveal RSVP Card) */}
      <div
        ref={hatContainerRef}
        className="absolute bottom-[33%] left-1/2 -translate-x-1/2 z-20"
      >
        {/* Enchanted Sorting Hat "Thank You" Speech Bubble on Send RSVP */}
        <AnimatePresence>
          {hatThankYou && (
            <motion.div
              key="hat-thank-you-bubble"
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 12, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.92 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-3 z-30 whitespace-nowrap"
            >
              <div className="relative px-5 py-2 rounded-full border border-[#e5c158]/80 bg-[#120d0a]/92 backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.85),0_0_24px_rgba(229,193,88,0.38)] flex items-center gap-2">
                <span aria-hidden="true" className="text-[#f5de92] text-xs">
                  &#10022;
                </span>
                <span className="font-harry text-[24px] leading-none tracking-[0.04em] text-[#f7dc88] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                  Thank You
                </span>
                <span aria-hidden="true" className="text-[#f5de92] text-xs">
                  &#10022;
                </span>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-[6px] left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 border-r border-b border-[#e5c158]/80 bg-[#120d0a]"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={handleHatClick}
          aria-label={
            phase === 'confirmed'
              ? 'Tap the Sorting Hat to view your confirmed RSVP'
              : 'Tap the Sorting Hat to open the RSVP card'
          }
          className="group relative flex flex-col items-center cursor-pointer bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f2d57c]/70 rounded-2xl"
        >
          {/* Radiant Golden Portal Glow Inside the Gap Under the Cap */}
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{
              opacity: hatLifted ? 0.95 : 0,
              scale: hatLifted ? 1.15 : 0.4,
            }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 w-44 h-20 rounded-full blur-xl"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(253, 224, 71, 0.72) 0%, rgba(217, 119, 6, 0.32) 52%, transparent 80%)',
            }}
          />

          {/* Emerging Miniature Card Preview Rising Out of the Underside Gap */}
          <AnimatePresence>
            {hatLifted && !isCardOpen && (
              <motion.img
                key="hat-emerging-card"
                src="/images/rsvp-parchment-card.png"
                alt=""
                aria-hidden="true"
                initial={{ opacity: 0, y: -34, scale: 0.14, rotate: -6 }}
                animate={{
                  opacity: [0, 1, 1],
                  y: [-34, 8, 22],
                  scale: [0.14, 0.34, 0.44],
                  rotate: [-6, -2, 0],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[150px] h-auto z-10 drop-shadow-[0_0_24px_rgba(253,224,71,0.65)]"
              />
            )}
          </AnimatePresence>

          {/* Subtle Hover Aura */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 rounded-full blur-2xl opacity-0 group-hover:opacity-70 transition-opacity duration-300"
            style={{
              background:
                'radial-gradient(circle, rgba(229, 193, 88, 0.36) 0%, transparent 72%)',
            }}
          />

          {/* Levitating Cap Wrapper (Creates Visible Gap Above Stool on Click) */}
          <motion.div
            initial={false}
            animate={
              hatLifted
                ? { y: -112, rotate: -6, scale: 1.04 }
                : { y: 0, rotate: 0, scale: 1 }
            }
            transition={{
              type: 'spring',
              stiffness: 185,
              damping: 18,
            }}
            className="relative z-20"
          >
            <SortingHat
              speaking={hatSpeaking}
              className="w-[222px] transition-transform duration-300 group-hover:scale-[1.03] active:scale-[0.98]"
            />
          </motion.div>

          {/* Compact Plain Label Below Brim */}
          <motion.div
            initial={false}
            animate={{ opacity: hatLifted ? 0 : 1 }}
            transition={{ duration: 0.18 }}
            className="absolute top-full left-1/2 -translate-x-1/2 mt-4 flex flex-col items-center whitespace-nowrap"
          >
            <span className="font-display text-[10px] tracking-[0.22em] uppercase text-[#f5de92] drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] group-hover:text-[#fff6dc] transition-colors">
              Tap to RSVP
            </span>

            {ledgerCount > 0 && (
              <p className="mt-1.5 font-serif-body italic text-[11px] text-[#e5d8bd]/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                {ledgerCount} {ledgerCount === 1 ? 'wizard has' : 'wizards have'} answered the call.
              </p>
            )}
          </motion.div>
        </button>
      </div>

      {/* Modal: Exact Deckled Dark Parchment Hogwarts RSVP Card Emerging From Inside Cap */}
      <AnimatePresence>
        {isCardOpen && (
          <motion.div
            key="rsvp-card-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto no-scrollbar py-8 px-3 bg-[#03070e]/90 backdrop-blur-md"
            onClick={closeRsvpCard}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="RSVP Invitation Card"
              initial={{ opacity: 0, y: 24, scale: 0.24, rotate: -5 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, y: 28, scale: 0.22, rotate: 4 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto w-full max-w-[346px] overflow-visible drop-shadow-[0_28px_70px_rgba(0,0,0,0.95)]"
            >
              {/* Authentic Torn Dark Parchment & Castle Silhouette Background */}
              <img
                src="/images/rsvp-parchment-card.png"
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none absolute inset-0 w-full h-full object-fill select-none"
              />

              {/* Subtle Close Button */}
              <button
                type="button"
                onClick={closeRsvpCard}
                aria-label="Close RSVP card"
                className="absolute top-3.5 right-3.5 z-30 w-7 h-7 rounded-full border border-[#b99652]/45 bg-[#161310]/75 flex items-center justify-center text-[#dfc074]/85 hover:bg-[#3e161b] hover:text-[#fff2d6] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              {/* Embossed Crimson Wax Seal (Doubled 96px Size & Shifted Slightly Downward) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-5 -right-1 z-[25] -rotate-6"
              >
                <WaxSeal pressed={phase !== 'form'} size={96} />
              </div>

              {/* Card Overlay Form */}
              <div className="relative z-20 px-7 pt-11 pb-8 text-center text-[#efe2c6]">
                <h3 className="font-harry text-[34px] leading-[0.94] text-[#d9ba73] drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                  A Magical
                  <br />
                  Celebration Awaits...
                </h3>

                <AnimatePresence mode="wait">
                  {phase === 'confirmed' && confirmedRecord ? (
                    <motion.div
                      key="confirmed-parchment"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-4 py-2"
                    >
                      <div className="flex justify-center mb-3">
                        <WaxSeal pressed size={78} />
                      </div>

                      <h4 className="font-harry text-[26px] leading-tight text-[#d9ba73]">
                        Your Owl Has Departed!
                      </h4>
                      <p className="mt-1 font-serif-body text-sm text-[#e8dcc4]">
                        Thank you, <strong className="text-[#fff4dc]">{confirmedRecord.guest_name}</strong>.
                      </p>

                      <div className="mt-3.5 rounded-[2px] border border-[#b4924e]/55 bg-[#12100e]/65 p-3 text-left font-serif-body text-sm text-[#e7d9bc] space-y-1.5">
                        <div className="flex justify-between gap-2">
                          <span className="text-[#cbbca0]">Response:</span>
                          <span className="font-semibold text-[#fff3d6]">
                            {confirmedRecord.attendance === 'attending'
                              ? `Attending (${confirmedRecord.guest_count} ${confirmedRecord.guest_count === 1 ? 'Guest' : 'Guests'
                              })`
                              : 'Unable to Attend'}
                          </span>
                        </div>
                        {confirmedRecord.special_message && (
                          <div className="pt-1 border-t border-[#b4924e]/25">
                            <span className="text-xs uppercase tracking-[0.08em] text-[#cbbca0] block">
                              Wishes:
                            </span>
                            <p className="italic text-[#f7ecd5]">
                              “{confirmedRecord.special_message}”
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-center gap-2">
                        <ButtonFlourish />
                        <button
                          type="button"
                          onClick={handleSendAnother}
                          className="min-h-[36px] px-4 py-1.5 rounded-[3px] border border-[#c8a760]/85 bg-[#46161b] hover:bg-[#5c1c23] font-display text-[11px] tracking-[0.14em] uppercase text-[#fff1d4] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Feather className="w-3.5 h-3.5" />
                          <span>Send Another</span>
                        </button>
                        <ButtonFlourish flip />
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="rsvp-parchment-form"
                      onSubmit={handleSubmit}
                      noValidate
                      className="mt-2.5 space-y-2.5"
                    >
                      {/* Sealing Wax Overlay */}
                      {phase === 'sealing' && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="absolute inset-0 z-30 bg-[#120f0c]/88 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center"
                        >
                          <WaxSeal pressed size={96} />
                          <p className="mt-3 font-harry text-[26px] text-[#d9ba73] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                            Sealing Invitation...
                          </p>
                        </motion.div>
                      )}

                      {/* Error Alert */}
                      {submitError && (
                        <div
                          role="alert"
                          className="flex items-center justify-center gap-1.5 rounded-[2px] border border-red-400/50 bg-[#3a1216]/85 px-2.5 py-1 text-xs font-serif-body text-red-100"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-300" />
                          <span>{submitError}</span>
                        </div>
                      )}

                      {/* Your Name */}
                      <div>
                        <label
                          htmlFor="rsvp-name"
                          className="block font-harry text-[22px] leading-tight text-[#d9ba73] mb-1 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]"
                        >
                          Your Name
                        </label>
                        <input
                          id="rsvp-name"
                          type="text"
                          required
                          value={form.guest_name}
                          onChange={(e) => updateField('guest_name', e.target.value)}
                          placeholder="[ Enter Your Name ]"
                          className="w-full h-[32px] rounded-[2px] border border-[#b4924e]/60 bg-[#12100e]/45 px-3 text-center font-serif-body text-[14px] text-[#f3e7cf] placeholder:text-[#d8ccb2]/85 focus:outline-none focus:border-[#f0cf7b] focus:ring-1 focus:ring-[#d9ba73]/40 transition-colors"
                        />
                        {fieldErrors.guest_name && (
                          <p className="mt-0.5 text-[11px] font-serif-body text-red-300">
                            {fieldErrors.guest_name}
                          </p>
                        )}
                      </div>

                      {/* Will You Join Our Celebration? */}
                      <div>
                        <span className="block font-harry text-[22px] leading-tight text-[#d9ba73] mb-1 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
                          Will You Join Our Celebration?
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          {(
                            [
                              {
                                value: 'attending' as AttendanceStatus,
                                label: "[ YES, I'LL BE THERE ]",
                              },
                              {
                                value: 'declined' as AttendanceStatus,
                                label: "[ SORRY, CAN'T MAKE IT ]",
                              },
                            ] as const
                          ).map((opt) => {
                            const active = form.attendance === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => updateField('attendance', opt.value)}
                                className={`h-[32px] rounded-[3px] border px-1 font-display text-[8.5px] tracking-[0.04em] uppercase transition-all cursor-pointer ${active
                                    ? 'border-[#d9ba73] bg-[#4b171c] text-[#fff2d6] shadow-[0_0_12px_rgba(217,186,115,0.28)]'
                                    : 'border-[#9e7f46]/70 bg-[#2b1417]/80 text-[#e4d6b9]/85 hover:border-[#d9ba73] hover:text-[#fff2d6]'
                                  }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Number of Guests */}
                      {form.attendance === 'attending' && (
                        <div>
                          <label
                            htmlFor="rsvp-guests"
                            className="block font-harry text-[22px] leading-tight text-[#d9ba73] mb-1 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]"
                          >
                            Number of Guests
                          </label>
                          <div className="relative w-[206px] mx-auto">
                            <select
                              id="rsvp-guests"
                              value={form.guest_count}
                              onChange={(e) =>
                                updateField('guest_count', Number(e.target.value))
                              }
                              style={{ colorScheme: 'dark', textAlignLast: 'center' }}
                              className="appearance-none w-full h-[30px] rounded-[2px] border border-[#b4924e]/60 bg-[#14110f]/75 pl-3 pr-7 text-center font-serif-body text-[13px] text-[#ebe0c6] focus:outline-none focus:border-[#f0cf7b] cursor-pointer"
                            >
                              <option value={0}>[ Select Guest Count ]</option>
                              {[1, 2, 3, 4, 5, 6].map((n) => (
                                <option key={n} value={n}>
                                  {n === 1 ? '[ 1 Guest ]' : `[ ${n} Guests ]`}
                                </option>
                              ))}
                            </select>
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] text-[#c8a760]"
                            >
                              &#9660;
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Leave a Message for the Couple */}
                      <div>
                        <label
                          htmlFor="rsvp-message"
                          className="block font-harry text-[22px] leading-tight text-[#d9ba73] mb-1 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]"
                        >
                          Leave a Message for the Couple
                        </label>
                        <textarea
                          id="rsvp-message"
                          rows={3}
                          value={form.special_message}
                          onChange={(e) => updateField('special_message', e.target.value)}
                          placeholder="[ Write your wishes here... ]"
                          className="w-full h-[68px] rounded-[2px] border border-[#b4924e]/55 bg-[#241c15]/45 px-3 py-1.5 font-serif-body text-[13px] text-[#f3e7cf] placeholder:text-[#dfd3ba]/80 focus:outline-none focus:border-[#f0cf7b] resize-none"
                        />
                      </div>

                      {/* Submit CTA Flanked by Symmetrical Filigree */}
                      <div className="pt-1 flex items-center justify-center gap-2">
                        <ButtonFlourish />
                        <motion.button
                          type="submit"
                          disabled={submitting || phase !== 'form'}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="min-h-[34px] px-4 py-1.5 rounded-[3px] border border-[#c8a760]/85 bg-[#46161b] hover:bg-[#5c1c23] font-display font-semibold text-[11px] tracking-[0.12em] uppercase text-[#fff1d4] shadow-[0_6px_18px_rgba(0,0,0,0.8)] inline-flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer transition-colors"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>[ SENDING... ]</span>
                            </>
                          ) : (
                            <span>[ SEND RSVP ]</span>
                          )}
                        </motion.button>
                        <ButtonFlourish flip />
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
