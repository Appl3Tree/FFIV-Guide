import { useId } from 'react';

interface TwinMoonCrestProps {
  className?: string;
  decorative?: boolean;
}

export function TwinMoonCrest({
  className = 'h-9 w-9 shrink-0',
  decorative = true,
}: TwinMoonCrestProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const diskId = `${uid}-lunar-disk`;
  const goldRimId = `${uid}-paladin-rim`;
  const bladeGradId = `${uid}-paladin-blade`;
  const redMoonId = `${uid}-red-moon`;
  const blueCrescentId = `${uid}-blue-planet`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={
        decorative
          ? undefined
          : 'Baron Paladin Greatsword bisecting the Blue Planet crescent and Red Moon emblem'
      }
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={diskId} cx="46%" cy="34%" r="68%">
          <stop offset="0%" stopColor="#352572" />
          <stop offset="58%" stopColor="#1b133d" />
          <stop offset="100%" stopColor="#0c0a1d" />
        </radialGradient>
        <linearGradient id={goldRimId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fbf0c8" />
          <stop offset="50%" stopColor="#e2c675" />
          <stop offset="100%" stopColor="#9a6e17" />
        </linearGradient>
        <linearGradient id={bladeGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="48%" stopColor="#e9e4ff" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
        <radialGradient id={redMoonId} cx="38%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fda4af" />
          <stop offset="52%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#881337" />
        </radialGradient>
        <linearGradient id={blueCrescentId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="55%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#3730a3" />
        </linearGradient>
      </defs>

      {/* Outer Baron Observatory Seal */}
      <circle
        cx="32"
        cy="32"
        r="29"
        fill={`url(#${diskId})`}
        stroke={`url(#${goldRimId})`}
        strokeWidth="2.3"
      />
      <circle
        cx="32"
        cy="32"
        r="24"
        fill="none"
        stroke="#c4b5fd"
        strokeWidth="0.85"
        strokeOpacity="0.55"
        strokeDasharray="2.8 2.2"
      />

      {/* Orbital Arc linking Blue Planet and Red Moon */}
      <ellipse
        cx="32"
        cy="32"
        rx="20"
        ry="11"
        transform="rotate(-24 32 32)"
        fill="none"
        stroke="#e2c675"
        strokeWidth="0.9"
        strokeOpacity="0.55"
      />

      {/* Blue Planet Crescent (Left) */}
      <path
        d="M25.5 20.5 A12.5 12.5 0 1 0 25.5 43.5 A9.5 9.5 0 1 1 25.5 20.5 Z"
        fill={`url(#${blueCrescentId})`}
        stroke="#e0f2fe"
        strokeWidth="0.7"
      />

      {/* Red Moon Sphere (Right) */}
      <circle
        cx="43.5"
        cy="24.5"
        r="7.8"
        fill={`url(#${redMoonId})`}
        stroke="#ffe4e6"
        strokeWidth="0.85"
      />
      <circle cx="41.5" cy="22.8" r="1.6" fill="#fff1f2" fillOpacity="0.55" />

      {/* Baron Paladin Greatsword bisecting the Twin Moons */}
      <polygon
        points="32,7 35.4,15.5 34.4,42 29.6,42 28.6,15.5"
        fill={`url(#${bladeGradId})`}
        stroke="#312266"
        strokeWidth="0.8"
      />
      <line x1="32" y1="10.5" x2="32" y2="41" stroke="#c4b5fd" strokeWidth="0.95" />

      {/* Winged Baron Crossguard */}
      <path
        d="M20.5 41.5 L29.5 43.2 L32 45.2 L34.5 43.2 L43.5 41.5 L35.5 46.2 L32 47.4 L28.5 46.2 Z"
        fill={`url(#${goldRimId})`}
        stroke="#1a1533"
        strokeWidth="0.7"
      />

      {/* Grip & Lunar Crystal Pommel */}
      <rect x="30.4" y="46.5" width="3.2" height="7.5" rx="1" fill="#4c1d95" stroke="#e2c675" strokeWidth="0.75" />
      <polygon
        points="32,53.2 35.2,56.4 32,59.4 28.8,56.4"
        fill="#e2c675"
        stroke="#ffffff"
        strokeWidth="0.7"
      />
    </svg>
  );
}
