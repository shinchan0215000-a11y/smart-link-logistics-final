import { useState } from 'react';
import { Anchor } from 'lucide-react';

interface MediaBackdropProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  scrimClassName?: string;
}

export default function MediaBackdrop({
  src,
  alt,
  className = '',
  imgClassName = '',
  scrimClassName = 'bg-gradient-to-t from-[#040814] via-[#040814]/60 to-[#040814]/30',
}: MediaBackdropProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-[#060e20] ${className}`}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#07142b] via-[#040814] to-[#082038] p-6 text-center"
        >
          <Anchor className="h-8 w-8 text-cyan-400/70" />
          <p className="text-xs font-medium text-slate-400 max-w-xs">{alt}</p>
        </div>
      )}
      <div className={`pointer-events-none absolute inset-0 ${scrimClassName}`} />
    </div>
  );
}
