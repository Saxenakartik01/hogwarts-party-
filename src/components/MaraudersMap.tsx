import React, { useEffect, useId, useRef } from 'react';

interface MaraudersMapProps {
  onSelectCourse?: (courseId: string) => void;
}

// Monotonically left-and-down cubic Bézier route from Top-Right to Bottom-Left
const TRAIN_TRACK_PATH =
  'M 366 18 C 338 118, 318 212, 294 294 C 266 378, 178 386, 108 416 C 58 438, 22 458, -12 478';

const STEAM_PUFFS = [0, 1, 2, 3, 4, 5, 6];

interface MapPin {
  id: string;
  label: string;
  x: number;
  y: number;
  numeral: string;
}

const FEAST_PINS: MapPin[] = [
  { id: 'welcome-feast', label: 'Great Hall', x: 180, y: 326, numeral: 'I' },
  { id: 'butterbeer-elixirs', label: 'Cellar Vault', x: 76, y: 212, numeral: 'II' },
  { id: 'enchanted-desserts', label: 'Kitchens', x: 266, y: 224, numeral: 'III' },
  { id: 'spellbinding-music', label: 'Courtyard', x: 86, y: 370, numeral: 'IV' },
];

export const MaraudersMap: React.FC<MaraudersMapProps> = ({ onSelectCourse }) => {
  const uid = useId().replace(/:/g, '');
  const steamGradId = `express-steam-${uid}`;

  const pathRef = useRef<SVGPathElement | null>(null);
  const locoRef = useRef<SVGGElement | null>(null);
  const coach1Ref = useRef<SVGGElement | null>(null);
  const coach2Ref = useRef<SVGGElement | null>(null);
  const puffRefs = useRef<Array<SVGCircleElement | null>>([]);
  const cylPuffRef = useRef<SVGCircleElement | null>(null);
  const carGroupRef = useRef<SVGGElement | null>(null);
  const carShadowRef = useRef<SVGEllipseElement | null>(null);

  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) return;

    const totalLength = pathEl.getTotalLength();
    if (!totalLength || !Number.isFinite(totalLength)) return;

    let rafId: number;
    // Slow, majestic express crawl along the curved viaduct/track
    const cycleMs = 28000;
    const startOffset = performance.now() - 5600;

    const sampleTransform = (dist: number) => {
      const clamped = Math.max(0, Math.min(totalLength, dist));
      const p0 = pathEl.getPointAtLength(Math.max(0, clamped - 2));
      const p1 = pathEl.getPointAtLength(Math.min(totalLength, clamped + 2));
      const pt = pathEl.getPointAtLength(clamped);

      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const angle = -(Math.atan2(dy, Math.max(0.001, -dx)) * 180) / Math.PI;
      return { x: pt.x, y: pt.y, ux, uy, angle };
    };

    const setCarTransform = (
      el: SVGGElement | null,
      dist: number,
      chugOffset = 0,
      chugTilt = 0
    ) => {
      if (!el) return 0;
      if (dist < -16 || dist > totalLength + 16) {
        el.setAttribute('opacity', '0');
        return 0;
      }
      const { x, y, angle } = sampleTransform(dist);
      const edgeFade =
        dist < 18
          ? Math.max(0, (dist + 16) / 34)
          : dist > totalLength - 18
            ? Math.max(0, (totalLength + 16 - dist) / 34)
            : 1;
      el.setAttribute('opacity', edgeFade.toFixed(2));
      el.setAttribute(
        'transform',
        `translate(${x.toFixed(2)} ${(y + chugOffset).toFixed(2)}) rotate(${(angle + chugTilt).toFixed(2)})`
      );
      return edgeFade;
    };

    const tick = (now: number) => {
      const progress = ((now - startOffset) % cycleMs) / cycleMs;
      const headDist = -14 + progress * (totalLength + 104);

      // Subtle mechanical steam-engine boiler rock & piston pulse
      const pistonChug = Math.sin(now * 0.024) * 0.34;
      const boilerRock = Math.sin(now * 0.012) * 0.65;

      const locoOpacity = setCarTransform(locoRef.current, headDist, pistonChug, boilerRock);
      setCarTransform(coach1Ref.current, headDist - 38, pistonChug * 0.5, 0);
      setCarTransform(coach2Ref.current, headDist - 60, pistonChug * 0.4, 0);

      // Rich billowing steam plume trailing backward from Hogwarts Express 5972 funnel
      if (headDist >= 4 && headDist <= totalLength - 2 && locoOpacity > 0.1) {
        const { x, y, ux, uy, angle } = sampleTransform(headDist);
        const rad = ((angle + boilerRock) * Math.PI) / 180;
        const funnelX = x + -14 * Math.cos(rad) - -19 * Math.sin(rad);
        const funnelY = y + pistonChug + -14 * Math.sin(rad) + -19 * Math.cos(rad);

        STEAM_PUFFS.forEach((idx) => {
          const puffEl = puffRefs.current[idx];
          if (!puffEl) return;
          const p = (now * 0.00052 + idx / STEAM_PUFFS.length) % 1;
          const sway = Math.sin(p * 7.5 + idx * 1.3) * 3.8;
          // Drift opposite train travel vector (-ux, -uy) and rise gently upward
          const px = funnelX - ux * (p * 34) + sway;
          const py = funnelY - uy * (p * 26) - p * 26;
          const pr = 2.6 + p * 12.5;
          const po = locoOpacity * 0.78 * (1 - p) * (p < 0.08 ? p / 0.08 : 1);

          puffEl.setAttribute('cx', px.toFixed(1));
          puffEl.setAttribute('cy', py.toFixed(1));
          puffEl.setAttribute('r', pr.toFixed(1));
          puffEl.setAttribute('opacity', Math.max(0, po).toFixed(2));
        });

        // Front cylinder steam exhaust puff at driving wheel stroke cadence
        if (cylPuffRef.current) {
          const cp = (now * 0.0021) % 1;
          const cylX = x + -11 * Math.cos(rad) - -2 * Math.sin(rad);
          const cylY = y + -11 * Math.sin(rad) + -2 * Math.cos(rad);
          cylPuffRef.current.setAttribute('cx', (cylX - ux * cp * 12 - 2).toFixed(1));
          cylPuffRef.current.setAttribute('cy', (cylY - cp * 6).toFixed(1));
          cylPuffRef.current.setAttribute('r', (1.5 + cp * 4.5).toFixed(1));
          cylPuffRef.current.setAttribute('opacity', (locoOpacity * 0.55 * (1 - cp)).toFixed(2));
        }
      } else {
        puffRefs.current.forEach((el) => el?.setAttribute('opacity', '0'));
        cylPuffRef.current?.setAttribute('opacity', '0');
      }

      // Enchanted Flying Car gliding steadily alongside Hogwarts Express 5972 (no circling/flipping)
      const carTrackDist = Math.max(0, Math.min(totalLength, headDist - 12));
      if (headDist >= -6 && headDist <= totalLength + 38 && carGroupRef.current) {
        const focus = sampleTransform(carTrackDist);
        const alongDrift = Math.sin(now * 0.0011) * 4;
        const sideOffset = 23 + Math.sin(now * 0.0015) * 2.5;
        const hoverBob = -4 + Math.sin(now * 0.0024) * 3.2;

        // Track perpendicular normal (-uy, ux) keeps car slightly upper-left beside the train
        const carX = focus.x + focus.ux * alongDrift + -focus.uy * sideOffset;
        const carY = focus.y + focus.uy * alongDrift + focus.ux * sideOffset + hoverBob;
        const carTilt = focus.angle * 0.65 + Math.sin(now * 0.0019) * 3.2;
        const carFade =
          headDist < 14
            ? Math.max(0, (headDist + 6) / 20)
            : headDist > totalLength + 12
              ? Math.max(0, (totalLength + 38 - headDist) / 26)
              : 1;

        carGroupRef.current.setAttribute('opacity', carFade.toFixed(2));
        carGroupRef.current.setAttribute(
          'transform',
          `translate(${carX.toFixed(2)} ${carY.toFixed(2)}) rotate(${carTilt.toFixed(2)})`
        );

        if (carShadowRef.current) {
          carShadowRef.current.setAttribute('cx', (carX + 1).toFixed(1));
          carShadowRef.current.setAttribute('cy', (carY + 13 - hoverBob * 0.3).toFixed(1));
          carShadowRef.current.setAttribute('opacity', (0.28 * carFade).toFixed(2));
        }
      } else {
        carGroupRef.current?.setAttribute('opacity', '0');
        carShadowRef.current?.setAttribute('opacity', '0');
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="relative w-full rounded-2xl border-2 border-[#d4af37]/65 shadow-[0_24px_64px_rgba(0,0,0,0.85)] overflow-hidden bg-[#d4bc94]">
      {/* Authentic Hand-Inked Marauder's Map Parchment Aspect Container */}
      <div className="relative w-full" style={{ aspectRatio: '3 / 4' }}>
        <img
          src="/images/marauders-map-bg.jpg"
          alt="Hand-inked Marauder's Map of Hogwarts grounds with Hogwarts Express 5972 and flying car along a curved route from top-right to bottom-left"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover select-none"
        />

        {/* Soft Antique Edge Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 32px rgba(46, 25, 10, 0.45)',
          }}
        />

        {/* SVG Ink Overlays: Titles, Curved Railway, Slow 5972 Train, Steam & Orbiting Flying Car */}
        <svg
          viewBox="0 0 360 480"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={steamGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fffcf4" stopOpacity="0.9" />
              <stop offset="48%" stopColor="#f3e7cf" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#dfc8a0" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ink Banner Subheading Below Scroll Ribbon */}
          <text
            x="180"
            y="123"
            textAnchor="middle"
            fill="#4a2811"
            fontSize="9"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontStyle="italic"
            fontWeight="600"
            opacity="0.92"
          >
            Messrs. Moony, Wormtail, Padfoot &amp; Prongs
          </text>
          <text
            x="180"
            y="134"
            textAnchor="middle"
            fill="#5e3416"
            fontSize="6.5"
            fontFamily="Cinzel, Georgia, serif"
            fontWeight="700"
            letterSpacing="1.2"
            opacity="0.88"
          >
            PRESENT THE GREAT HALL FEAST
          </text>

          {/* Pennant Banner Label */}
          <text
            x="96"
            y="163"
            textAnchor="middle"
            fill="#42220d"
            fontSize="5.8"
            fontFamily="Cinzel, Georgia, serif"
            fontWeight="700"
            letterSpacing="0.8"
          >
            HOGWARTS
          </text>

          {/* Central Crimson Courtyard Title */}
          <text
            x="180"
            y="246"
            textAnchor="middle"
            fill="#f7e7c4"
            fontSize="10"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontStyle="italic"
          >
            The
          </text>
          <text
            x="180"
            y="260"
            textAnchor="middle"
            fill="#f7e7c4"
            fontSize="11.5"
            fontFamily="Cinzel, Georgia, serif"
            fontWeight="700"
            letterSpacing="1.2"
          >
            MARAUDER&apos;S
          </text>
          <text
            x="180"
            y="274"
            textAnchor="middle"
            fill="#f7e7c4"
            fontSize="10.5"
            fontFamily="Cinzel, Georgia, serif"
            fontWeight="700"
            letterSpacing="1.4"
          >
            FEAST MAP
          </text>

          {/* Route Waypoint Labels (Top-Right Express Entry -> Bottom-Left Siding) */}
          <text
            x="342"
            y="18"
            textAnchor="end"
            fill="#4d2612"
            fontSize="6.5"
            fontFamily="Cinzel, Georgia, serif"
            fontWeight="700"
            letterSpacing="0.8"
          >
            HOGWARTS EXPRESS 5972
          </text>
          <text
            x="14"
            y="450"
            textAnchor="start"
            fill="#4d2612"
            fontSize="6.5"
            fontFamily="Cinzel, Georgia, serif"
            fontWeight="700"
            letterSpacing="0.8"
          >
            &larr; PLATFORM 9&frac34;
          </text>

          {/* Curved Railway Track Path: Top-Right to Bottom-Left */}
          <path ref={pathRef} d={TRAIN_TRACK_PATH} fill="none" stroke="transparent" />
          {/* Wooden Sleepers Along Curve */}
          <path
            d={TRAIN_TRACK_PATH}
            fill="none"
            stroke="#593216"
            strokeWidth="9.5"
            strokeDasharray="2 6.5"
            strokeOpacity="0.68"
          />
          {/* Outer Dark Iron Rails */}
          <path
            d={TRAIN_TRACK_PATH}
            fill="none"
            stroke="#361c0a"
            strokeWidth="4.6"
            strokeOpacity="0.88"
          />
          {/* Inner Parchment Ballast Track Bed */}
          <path
            d={TRAIN_TRACK_PATH}
            fill="none"
            stroke="#d4bc94"
            strokeWidth="2.3"
            strokeOpacity="0.92"
          />

          {/* Billowing Multi-Layered Steam Plume + Cylinder Vent */}
          {STEAM_PUFFS.map((idx) => (
            <circle
              key={idx}
              ref={(el) => {
                puffRefs.current[idx] = el;
              }}
              cx="-40"
              cy="-40"
              r="4"
              fill={`url(#${steamGradId})`}
              opacity="0"
            />
          ))}
          <circle
            ref={cylPuffRef}
            cx="-40"
            cy="-40"
            r="3"
            fill={`url(#${steamGradId})`}
            opacity="0"
          />

          {/* Coach 2 (Detailed Crimson & Gold Express Carriage) */}
          <g ref={coach2Ref} opacity="0">
            <ellipse cx="0" cy="1" rx="9" ry="1.8" fill="#2d1507" opacity="0.32" />
            <rect
              x="-9.5"
              y="-8"
              width="19"
              height="7.5"
              rx="1.2"
              fill="#6f1712"
              stroke="#2a1106"
              strokeWidth="0.85"
            />
            <line x1="-10" y1="-8.2" x2="10" y2="-8.2" stroke="#2c211b" strokeWidth="1.4" />
            <line x1="-9.5" y1="-3" x2="9.5" y2="-3" stroke="#d4af37" strokeWidth="0.65" opacity="0.9" />
            <rect x="-7.4" y="-6.5" width="3" height="2.6" rx="0.4" fill="#fde68a" opacity="0.92" />
            <rect x="-1.5" y="-6.5" width="3" height="2.6" rx="0.4" fill="#fde68a" opacity="0.92" />
            <rect x="4.4" y="-6.5" width="3" height="2.6" rx="0.4" fill="#fde68a" opacity="0.92" />
            <circle cx="-6" cy="0.6" r="1.2" fill="#1c0f08" stroke="#c8962e" strokeWidth="0.4" />
            <circle cx="-2.8" cy="0.6" r="1.2" fill="#1c0f08" stroke="#c8962e" strokeWidth="0.4" />
            <circle cx="2.8" cy="0.6" r="1.2" fill="#1c0f08" stroke="#c8962e" strokeWidth="0.4" />
            <circle cx="6" cy="0.6" r="1.2" fill="#1c0f08" stroke="#c8962e" strokeWidth="0.4" />
          </g>

          {/* Coach 1 (Detailed Crimson & Gold Express Carriage + Coupling Link) */}
          <g ref={coach1Ref} opacity="0">
            <ellipse cx="0" cy="1" rx="9" ry="1.8" fill="#2d1507" opacity="0.32" />
            <line x1="-13" y1="-2" x2="-9.5" y2="-2" stroke="#2a1106" strokeWidth="1" />
            <rect
              x="-9.5"
              y="-8"
              width="19"
              height="7.5"
              rx="1.2"
              fill="#7c1b15"
              stroke="#2a1106"
              strokeWidth="0.85"
            />
            <line x1="-10" y1="-8.2" x2="10" y2="-8.2" stroke="#2c211b" strokeWidth="1.4" />
            <line x1="-9.5" y1="-3" x2="9.5" y2="-3" stroke="#d4af37" strokeWidth="0.65" opacity="0.9" />
            <rect x="-7.4" y="-6.5" width="3" height="2.6" rx="0.4" fill="#fde68a" opacity="0.92" />
            <rect x="-1.5" y="-6.5" width="3" height="2.6" rx="0.4" fill="#fde68a" opacity="0.92" />
            <rect x="4.4" y="-6.5" width="3" height="2.6" rx="0.4" fill="#fde68a" opacity="0.92" />
            <circle cx="-6" cy="0.6" r="1.2" fill="#1c0f08" stroke="#c8962e" strokeWidth="0.4" />
            <circle cx="-2.8" cy="0.6" r="1.2" fill="#1c0f08" stroke="#c8962e" strokeWidth="0.4" />
            <circle cx="2.8" cy="0.6" r="1.2" fill="#1c0f08" stroke="#c8962e" strokeWidth="0.4" />
            <circle cx="6" cy="0.6" r="1.2" fill="#1c0f08" stroke="#c8962e" strokeWidth="0.4" />
          </g>

          {/* Hogwarts Express 5972 Locomotive + Tender Sprite */}
          <g ref={locoRef} opacity="0">
            <polygon points="-24,-7 -41,-13 -41,-1" fill="#fde047" opacity="0.32" />
            <ellipse cx="0" cy="1" rx="23" ry="2.2" fill="#2d1507" opacity="0.35" />
            <image
              href="/images/obj-hogwarts-express.png"
              x="-27"
              y="-20"
              width="54"
              height="22"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>

          {/* Ground Drop-Shadow Underneath Airborne Flying Car */}
          <ellipse
            ref={carShadowRef}
            cx="-40"
            cy="-40"
            rx="10"
            ry="2.6"
            fill="#2d1507"
            opacity="0"
          />

          {/* Small Sky-Blue Flying Car Escorting Alongside the Express Train */}
          <g ref={carGroupRef} opacity="0">
            <polygon points="-10,-1 -24,-5 -24,4" fill="#fde047" opacity="0.34" />
            <image
              href="/images/obj-map-flying-car.png"
              x="-12"
              y="-9"
              width="24"
              height="16"
              preserveAspectRatio="xMidYMid meet"
            />
          </g>
        </svg>

        {/* Interactive Clickable Feast Stop Markers Placed on the Map */}
        {FEAST_PINS.map((pin) => (
          <button
            key={pin.id}
            type="button"
            onClick={() => onSelectCourse?.(pin.id)}
            style={{
              left: `${(pin.x / 360) * 100}%`,
              top: `${(pin.y / 480) * 100}%`,
            }}
            aria-label={`Inspect ${pin.label} on the Feast map`}
            className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center cursor-pointer focus:outline-none"
          >
            <span className="w-5 h-5 rounded-full bg-[#6b1611] border border-[#e5c158] text-[#fff2d6] font-display font-bold text-[8.5px] flex items-center justify-center shadow-[0_3px_10px_rgba(0,0,0,0.65)] group-hover:scale-125 group-hover:bg-[#8a1e17] transition-transform">
              {pin.numeral}
            </span>
            <span className="mt-0.5 px-1.5 py-[1px] rounded bg-[#e8d5b2]/90 border border-[#6e3f1b]/45 font-display text-[7px] tracking-[0.08em] uppercase text-[#3b1e0a] shadow-sm whitespace-nowrap opacity-90 group-hover:opacity-100">
              {pin.label}
            </span>
          </button>
        ))}

        {/* Bottom Map Footer Whisper */}
        <div className="pointer-events-none absolute bottom-2 right-2.5 z-10">
          <span className="font-display text-[7.5px] tracking-[0.16em] uppercase text-[#43230e]/90 bg-[#dfc8a0]/75 px-2.5 py-0.5 rounded-full border border-[#5a3418]/25">
            Tap pins to inspect courses
          </span>
        </div>
      </div>
    </div>
  );
};
