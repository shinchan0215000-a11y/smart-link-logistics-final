import { useEffect, useRef, useState } from 'react';
import { Anchor } from 'lucide-react';

interface AmbientVideoBackdropProps {
  imageSrc: string;
  imageAlt: string;
  videoSrc?: string;
  animateMotion?: boolean;
  className?: string;
  scrimClassName?: string;
}

export default function AmbientVideoBackdrop({
  imageSrc,
  imageAlt,
  videoSrc,
  animateMotion = true,
  className = '',
  scrimClassName = 'bg-gradient-to-t from-[#040814] via-[#040814]/65 to-[#040814]/35',
}: AmbientVideoBackdropProps) {
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(!videoSrc);
  const [imgFailed, setImgFailed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!animateMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let frameId = 0;
    const start = performance.now();

    const resize = () => {
      canvas.width = canvas.clientWidth || 1280;
      canvas.height = canvas.clientHeight || 720;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = (now: number) => {
      const t = (now - start) * 0.001;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle atmospheric light drift & maritime radar horizon sweep
      const gx = w * (0.55 + Math.sin(t * 0.18) * 0.12);
      const gy = h * (0.42 + Math.cos(t * 0.14) * 0.08);
      const grad = ctx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(w, h) * 0.48);
      grad.addColorStop(0, 'rgba(34, 211, 238, 0.08)');
      grad.addColorStop(0.5, 'rgba(14, 165, 233, 0.03)');
      grad.addColorStop(1, 'rgba(4, 8, 20, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle water surface light reflections in lower third
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const y = h * (0.72 + i * 0.045);
        const offset = Math.sin(t * 0.65 + i * 1.1) * 40;
        ctx.beginPath();
        ctx.moveTo(w * 0.15 + offset, y);
        ctx.lineTo(w * 0.85 + offset, y);
        ctx.stroke();
      }

      frameId = requestAnimationFrame(draw);
    };

    frameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, [animateMotion]);

  return (
    <div className={`relative overflow-hidden bg-[#040814] ${className}`}>
      {/* Fallback / Base High-Resolution Photography */}
      {!imgFailed ? (
        <img
          src={imageSrc}
          alt={imageAlt}
          fetchPriority="high"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover transition-opacity duration-700 ${
            videoReady && !videoFailed ? 'opacity-0' : 'opacity-100'
          } ${animateMotion ? 'hero-slow-zoom' : ''}`}
        />
      ) : (
        <div
          role="img"
          aria-label={imageAlt}
          className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#07142b] via-[#040814] to-[#082038] p-6 text-center"
        >
          <Anchor className="h-8 w-8 text-cyan-400/70" />
          <p className="text-xs font-medium text-slate-400 max-w-xs">{imageAlt}</p>
        </div>
      )}

      {/* Optional Looping Muted Video Layer with Graceful Fallback */}
      {videoSrc && !videoFailed && (
        <video
          src={videoSrc}
          poster={imageSrc}
          autoPlay
          loop
          muted
          playsInline
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Subtle Ambient Light & Motion Overlay */}
      {animateMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      )}

      <div className={`pointer-events-none absolute inset-0 ${scrimClassName}`} />
    </div>
  );
}
