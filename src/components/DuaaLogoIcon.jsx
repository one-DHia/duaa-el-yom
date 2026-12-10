import React from 'react';

export default function DuaaLogoIcon({ size = 42 }) {
  return (
    <svg 
      width={size} 
      height={size * 1.1} 
      viewBox="0 0 100 115" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      style={{ filter: 'drop-shadow(0px 2px 8px rgba(245, 158, 11, 0.4))' }}
    >
      {/* Outer Mihrab Arch Frame */}
      <path 
        d="M 50 5 C 20 28 10 45 10 70 L 10 105 L 90 105 L 90 70 C 90 45 80 28 50 5 Z" 
        fill="url(#archBg)" 
        stroke="var(--accent-gold)" 
        strokeWidth="3.5"
      />

      {/* Inner Arch Accent */}
      <path 
        d="M 50 12 C 25 32 16 48 16 70 L 16 100 L 84 100 L 84 70 C 84 48 75 32 50 12 Z" 
        fill="none" 
        stroke="rgba(245, 158, 11, 0.4)" 
        strokeWidth="1.5"
      />

      {/* Background Mosque Domes & Minarets Silhouette */}
      <path 
        d="M 22 100 L 22 68 C 22 62 27 58 32 58 C 37 58 42 62 42 68 L 42 100 Z" 
        fill="rgba(245, 158, 11, 0.25)" 
      />
      <path 
        d="M 68 100 L 68 62 C 68 56 73 52 78 52 C 83 52 88 56 88 62 L 88 100 Z" 
        fill="rgba(245, 158, 11, 0.25)" 
      />
      {/* Central Dome */}
      <path 
        d="M 38 100 L 38 72 C 38 62 50 50 50 50 C 50 50 62 62 62 72 L 62 100 Z" 
        fill="rgba(245, 158, 11, 0.35)" 
      />

      {/* Crescent Moon on Dome */}
      <path 
        d="M 50 44 C 52 44 54 42 54 40 C 54 38 52 36 50 36 C 48.5 36 47.5 37 47 38 C 48 38.5 49 39.5 49 40 C 49 40.5 48 41.5 47 42 C 47.5 43 48.5 44 50 44 Z" 
        fill="var(--accent-gold-light)" 
      />

      {/* Kneeling Worshipper in Supplication Silhouette (White / Gold Accent) */}
      <g fill="var(--text-primary)">
        {/* Head */}
        <circle cx="53" cy="74" r="3.5" />
        {/* Torso & Raised Hands in Duaa */}
        <path d="M 53 78 C 50 82 48 88 47 96 L 63 96 C 63 90 60 84 57 80 C 58 78 60 76 61 74 C 60 74 58 75 56 77 Z" />
        {/* Kneeling Base */}
        <path d="M 45 96 C 45 93 48 90 53 90 C 58 90 65 93 65 96 Z" />
      </g>

      <defs>
        <linearGradient id="archBg" x1="50" y1="5" x2="50" y2="105" gradientUnits="userSpaceOnUse">
          <stop stopColor="#121620" />
          <stop offset="1" stopColor="#080a0d" />
        </linearGradient>
      </defs>
    </svg>
  );
}
