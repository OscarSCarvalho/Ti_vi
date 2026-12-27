// PROTÓTIPO — foto ilustrada (sem rostos reais) com marca d'água opcional.
import { useId } from "react";
import type { Photo } from "./data";

export function FakePhoto({
  photo,
  watermark = true,
  className = "",
}: {
  photo: Photo;
  watermark?: boolean;
  className?: string;
}) {
  const id = useId();
  const crowd = Array.from({ length: 14 }, (_, i) => ({
    x: ((i * 37 + photo.hue) % 400) + 10,
    y: 210 + ((i * 13) % 40),
    r: 16 + ((i * 7) % 8),
  }));
  const youX = photo.youAt * 400;

  return (
    <div className={`relative overflow-hidden bg-zinc-900 ${className}`}>
      <svg viewBox="0 0 400 300" className="block h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={`hsl(${photo.hue} 70% 30%)`} />
            <stop offset="1" stopColor={`hsl(${photo.hue} 60% 8%)`} />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#${id}-bg)`} />
        {[60, 200, 340].map((x) => (
          <polygon key={x} points={`${x},0 ${x - 70},300 ${x + 70},300`} fill={`hsl(${photo.hue + 40} 90% 75%)`} opacity="0.12" />
        ))}
        {crowd.map((p, i) => (
          <g key={i} fill="hsl(0 0% 6%)" opacity="0.85">
            <circle cx={p.x} cy={p.y} r={p.r} />
            <ellipse cx={p.x} cy={p.y + p.r * 2.6} rx={p.r * 1.6} ry={p.r * 1.8} />
          </g>
        ))}
        {/* A pessoa encontrada: em primeiro plano, iluminada pelo palco. */}
        <g fill={`hsl(${photo.hue} 25% 70%)`}>
          <circle cx={youX} cy={185} r={30} />
          <ellipse cx={youX} cy={268} rx={52} ry={50} />
        </g>
      </svg>
      {watermark && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <pattern id={`${id}-wm`} width="150" height="70" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
              <text x="0" y="40" fill="white" fillOpacity="0.35" fontSize="15" fontWeight="700" fontFamily="sans-serif">
                eu_tivi · prévia
              </text>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${id}-wm)`} />
        </svg>
      )}
    </div>
  );
}
