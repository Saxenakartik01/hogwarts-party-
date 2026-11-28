import React, { useEffect, useState } from 'react';

const processedCache = new Map<string, string>();
const inFlightCache = new Map<string, Promise<string>>();

async function removeBlackBackground(src: string, threshold = 26): Promise<string> {
  const key = `${src}:${threshold}`;
  if (processedCache.has(key)) return processedCache.get(key)!;
  if (inFlightCache.has(key)) return inFlightCache.get(key)!;

  const promise = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const total = w * h;
        const visited = new Uint8Array(total);
        const bgMask = new Uint8Array(total);

        const isDark = (idx: number) => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          return r <= threshold && g <= threshold && b <= threshold;
        };

        // BFS flood-fill from all four edges so interior dark details stay opaque
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const enqueue = (idx: number) => {
          if (!visited[idx] && isDark(idx)) {
            visited[idx] = 1;
            bgMask[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < w; x++) {
          enqueue(x);
          enqueue((h - 1) * w + x);
        }
        for (let y = 0; y < h; y++) {
          enqueue(y * w);
          enqueue(y * w + (w - 1));
        }

        while (head < tail) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;

          if (x > 0) enqueue(idx - 1);
          if (x < w - 1) enqueue(idx + 1);
          if (y > 0) enqueue(idx - w);
          if (y < h - 1) enqueue(idx + w);
        }

        // Apply transparency & smooth 1px feathering along foreground boundary
        for (let i = 0; i < total; i++) {
          const p = i * 4;
          if (bgMask[i]) {
            data[p + 3] = 0;
          } else {
            const x = i % w;
            const y = (i - x) / w;
            let bgNeighbors = 0;
            if (x > 0 && bgMask[i - 1]) bgNeighbors++;
            if (x < w - 1 && bgMask[i + 1]) bgNeighbors++;
            if (y > 0 && bgMask[i - w]) bgNeighbors++;
            if (y < h - 1 && bgMask[i + w]) bgNeighbors++;

            if (bgNeighbors > 0) {
              const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
              const edgeFactor = Math.min(1, lum / (threshold * 2.2));
              data[p + 3] = Math.round(data[p + 3] * (0.45 + 0.55 * edgeFactor));
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const resultUrl = canvas.toDataURL('image/png');
        processedCache.set(key, resultUrl);
        resolve(resultUrl);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });

  inFlightCache.set(key, promise);
  return promise;
}

export function useTransparentAsset(src: string, threshold = 26): string {
  const key = `${src}:${threshold}`;
  const [url, setUrl] = useState<string>(() => processedCache.get(key) || src);

  useEffect(() => {
    let active = true;
    removeBlackBackground(src, threshold).then((out) => {
      if (active) setUrl(out);
    });
    return () => {
      active = false;
    };
  }, [src, threshold]);

  return url;
}

interface TransparentAssetProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  threshold?: number;
}

export const TransparentAsset: React.FC<TransparentAssetProps> = ({
  src,
  threshold = 26,
  className = '',
  alt = '',
  ...rest
}) => {
  const cleanSrc = useTransparentAsset(src, threshold);
  return <img src={cleanSrc} alt={alt} className={className} {...rest} />;
};

interface WingFlappingOwlProps {
  className?: string;
  flipHorizontal?: boolean;
  flapSpeedMs?: number;
  paused?: boolean;
}

/**
 * Photorealistic Wing-Flapping Owl built from our custom generated owl asset.
 * Uses articulated wing slicing + 3D perspective wing-beat + body lift synchronization.
 */
export const WingFlappingOwl: React.FC<WingFlappingOwlProps> = ({
  className = 'w-44 h-auto',
  flipHorizontal = false,
  flapSpeedMs = 780,
  paused = false,
}) => {
  const owlUrl = useTransparentAsset('/images/obj-flying-owl.png', 28);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (paused) return;
    let rafId: number;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const angle = (elapsed / flapSpeedMs) * Math.PI * 2;
      setPhase(Math.sin(angle));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [flapSpeedMs, paused]);

  // Wing beat deformation values
  const leftScaleY = 1 - phase * 0.24;
  const leftRotate = phase * -10;
  const rightScaleY = 1 - phase * 0.28;
  const rightRotate = phase * 11;
  const bodyLiftY = -phase * 4.5;

  return (
    <div
      className={`relative select-none ${className}`}
      style={{
        transform: `${flipHorizontal ? 'scaleX(-1)' : ''} translateY(${bodyLiftY.toFixed(2)}px)`,
        aspectRatio: '3 / 2',
      }}
    >
      {/* Left Wing Layer */}
      <img
        src={owlUrl}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        style={{
          clipPath: 'polygon(0% 0%, 49% 0%, 46% 64%, 0% 66%)',
          transformOrigin: '47% 47%',
          transform: `rotate(${leftRotate.toFixed(2)}deg) scaleY(${leftScaleY.toFixed(3)})`,
          filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.45))',
        }}
      />

      {/* Right Wing Layer */}
      <img
        src={owlUrl}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        style={{
          clipPath: 'polygon(61% 25%, 100% 25%, 100% 68%, 60% 68%)',
          transformOrigin: '61% 46%',
          transform: `rotate(${rightRotate.toFixed(2)}deg) scaleY(${rightScaleY.toFixed(3)})`,
          filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.45))',
        }}
      />

      {/* Center Body, Head, Talons & Sealed Invitation Envelope */}
      <img
        src={owlUrl}
        alt="Flying Barn Owl carrying a sealed magical invitation"
        draggable={false}
        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        style={{
          clipPath: 'polygon(26% 36%, 64% 34%, 64% 100%, 26% 100%)',
          filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.55))',
        }}
      />
    </div>
  );
};
