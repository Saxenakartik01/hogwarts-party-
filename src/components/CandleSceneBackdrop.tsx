import React, { useId } from 'react';

export interface CandleFlameSpot {
  x: number;
  y: number;
  /** Radius of ambient candle glow in SVG image pixel space */
  r?: number;
  /** Delay (seconds) to stagger each flame's independent organic flicker */
  delay?: number;
}

interface CandleSceneBackdropProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  candles: CandleFlameSpot[];
  className?: string;
}

/**
 * Renders a background image locked inside an SVG `xMidYMid slice` viewport so
 * warm flickering candle blooms and swaying flame tips stay aligned pixel-exact
 * over photographed candles at every responsive aspect ratio.
 */
export const CandleSceneBackdrop: React.FC<CandleSceneBackdropProps> = ({
  src,
  alt,
  width,
  height,
  candles,
  className = 'w-full h-full',
}) => {
  const uid = useId().replace(/:/g, '');
  const bloomId = `candle-bloom-${uid}`;
  const coreId = `candle-core-${uid}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={alt}
      className={className}
    >
      <defs>
        <radialGradient id={bloomId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff7d6" stopOpacity="0.88" />
          <stop offset="28%" stopColor="#fde047" stopOpacity="0.48" />
          <stop offset="65%" stopColor="#f97316" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={coreId} cx="50%" cy="58%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="45%" stopColor="#fef08a" stopOpacity="0.85" />
          <stop offset="85%" stopColor="#fb923c" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
        </radialGradient>
      </defs>

      <image href={src} x="0" y="0" width={width} height={height} />

      <g style={{ mixBlendMode: 'screen' }} aria-hidden="true">
        {candles.map((candle, index) => {
          const r = candle.r ?? 22;
          const delay = candle.delay ?? (index * 0.37) % 2.4;
          return (
            <g key={`${candle.x}-${candle.y}-${index}`}>
              {/* Soft Ambient Candlelight Halo Pulse */}
              <circle
                cx={candle.x}
                cy={candle.y}
                r={r * 2.15}
                fill={`url(#${bloomId})`}
                className="animate-candle-halo"
                style={{
                  animationDelay: `${delay}s`,
                  transformOrigin: `${candle.x}px ${candle.y}px`,
                }}
              />
              {/* Swaying Golden Flame Tip Tongue */}
              <ellipse
                cx={candle.x}
                cy={candle.y - r * 0.14}
                rx={r * 0.24}
                ry={r * 0.46}
                fill={`url(#${coreId})`}
                className="animate-candle-flame"
                style={{
                  animationDelay: `${delay * 0.8}s`,
                  transformOrigin: `${candle.x}px ${candle.y + r * 0.18}px`,
                }}
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
};
