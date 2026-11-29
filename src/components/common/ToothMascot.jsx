import React from 'react';
import { motion } from 'framer-motion';

export const ToothMascot = ({
  mood = 'happy', // 'happy' | 'brushing' | 'thinking' | 'hero' | 'celebrating' | 'hurting'
  size = 140,
  animated = true,
  className = ''
}) => {
  return (
    <motion.div
      className={`tooth-mascot-wrapper ${className}`}
      style={{ width: size, height: size * 1.15, position: 'relative', display: 'inline-block' }}
      animate={
        animated
          ? {
              y: mood === 'celebrating' ? [0, -12, 0, -8, 0] : [0, -6, 0],
              rotate: mood === 'thinking' ? [0, -4, 4, 0] : [0, 1.5, -1.5, 0]
            }
          : {}
      }
      transition={{
        duration: mood === 'celebrating' ? 2 : 4,
        repeat: Infinity,
        ease: 'easeInOut'
      }}
    >
      <svg
        viewBox="0 0 200 230"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: '100%', height: '100%', filter: 'drop-shadow(0 10px 15px rgba(13, 148, 136, 0.2))' }}
      >
        <defs>
          <linearGradient id="toothGradient" x1="40" y1="20" x2="160" y2="200" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffffff" />
            <stop offset="0.75" stopColor="#f0fdfa" />
            <stop offset="1" stopColor="#ccfbf1" />
          </linearGradient>

          <linearGradient id="capeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#7c3aed" />
            <stop offset="1" stopColor="#06b6d4" />
          </linearGradient>

          <linearGradient id="cheekGrad" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#f43f5e" stopOpacity="0.45" />
            <stop offset="1" stopColor="#fb7185" stopOpacity="0.2" />
          </linearGradient>

          <linearGradient id="brushGrad" x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#06b6d4" />
            <stop offset="1" stopColor="#0d9488" />
          </linearGradient>
        </defs>

        {/* Hero Cape if mood === 'hero' */}
        {mood === 'hero' && (
          <path
            d="M50 85 C20 120, 10 180, 25 210 C50 190, 60 160, 65 130 Z M150 85 C180 120, 190 180, 175 210 C150 190, 140 160, 135 130 Z"
            fill="url(#capeGrad)"
            opacity="0.95"
          />
        )}

        {/* Graduation Cap if celebrating */}
        {mood === 'celebrating' && (
          <g transform="translate(42, -5) scale(0.6)">
            <polygon points="100,20 180,50 100,80 20,50" fill="#7c3aed" />
            <rect x="70" y="65" width="60" height="25" rx="4" fill="#6d28d9" />
            <path d="M170 55 L170 95 L175 105 L165 105 Z" fill="#f59e0b" />
            <circle cx="100" cy="45" r="5" fill="#f59e0b" />
          </g>
        )}

        {/* Tooth Body: Anatomical crown with twin roots */}
        <path
          d="M 55 45
             C 30 55, 20 85, 25 115
             C 30 145, 45 165, 55 195
             C 60 210, 75 215, 85 195
             C 92 180, 96 155, 100 155
             C 104 155, 108 180, 115 195
             C 125 215, 140 210, 145 195
             C 155 165, 170 145, 175 115
             C 180 85, 170 55, 145 45
             C 125 38, 108 46, 100 48
             C 92 46, 75 38, 55 45 Z"
          fill="url(#toothGradient)"
          stroke="#99f6e4"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* Enamel Highlight Shine */}
        <path
          d="M 45 65 C 38 85, 38 105, 42 120 C 44 110, 48 85, 60 70 C 53 66, 48 65, 45 65 Z"
          fill="#ffffff"
          opacity="0.85"
        />

        {/* Sparkling Stars */}
        <g opacity="0.9">
          <path d="M165 35 L168 45 L178 48 L168 51 L165 61 L162 51 L152 48 L162 45 Z" fill="#22d3ee" />
          <path d="M30 35 L32 41 L38 43 L32 45 L30 51 L28 45 L22 43 L28 41 Z" fill="#a78bfa" />
        </g>

        {/* Eyes based on mood */}
        {mood === 'hurting' ? (
          <g stroke="#0f172a" strokeWidth="3" strokeLinecap="round">
            {/* Screwed shut eyes > < */}
            <line x1="62" y1="88" x2="78" y2="98" />
            <line x1="62" y1="98" x2="78" y2="88" />
            <line x1="122" y1="88" x2="138" y2="98" />
            <line x1="122" y1="98" x2="138" y2="88" />
            {/* Bandage */}
            <rect x="75" y="125" width="45" height="18" rx="4" transform="rotate(-15 75 125)" fill="#fde68a" stroke="#d97706" strokeWidth="1.5" />
            <circle cx="95" cy="128" r="1.5" fill="#d97706" />
          </g>
        ) : mood === 'thinking' ? (
          <g>
            <circle cx="70" cy="90" r="9" fill="#0f172a" />
            <circle cx="73" cy="87" r="3" fill="#ffffff" />
            <circle cx="130" cy="85" r="9" fill="#0f172a" />
            <circle cx="133" cy="82" r="3" fill="#ffffff" />
            {/* Eyebrows angled */}
            <path d="M62 76 Q72 72 80 77" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M120 74 Q128 78 138 75" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        ) : (
          <g>
            {/* Big Friendly Anime-style Eyes */}
            <ellipse cx="70" cy="92" rx="9" ry="11" fill="#0f172a" />
            <circle cx="73" cy="87" r="4.5" fill="#ffffff" />
            <circle cx="67" cy="96" r="2" fill="#ffffff" />

            <ellipse cx="130" cy="92" rx="9" ry="11" fill="#0f172a" />
            <circle cx="133" cy="87" r="4.5" fill="#ffffff" />
            <circle cx="127" cy="96" r="2" fill="#ffffff" />
          </g>
        )}

        {/* Rosy Cheeks */}
        <ellipse cx="55" cy="108" rx="9" ry="6" fill="url(#cheekGrad)" />
        <ellipse cx="145" cy="108" rx="9" ry="6" fill="url(#cheekGrad)" />

        {/* Mouth Expression */}
        {mood === 'hurting' ? (
          <path d="M 85 118 Q 100 110 115 118" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" fill="none" />
        ) : mood === 'thinking' ? (
          <path d="M 90 112 Q 105 114 112 110" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" fill="none" />
        ) : (
          <g>
            {/* Wide Happy Smile */}
            <path
              d="M 75 106 C 75 128, 125 128, 125 106 Z"
              fill="#e11d48"
              stroke="#0f172a"
              strokeWidth="2.5"
            />
            {/* White tooth row inside mouth */}
            <path
              d="M 80 107 C 88 114, 112 114, 120 107 Z"
              fill="#ffffff"
            />
            {/* Tongue */}
            <path
              d="M 92 122 C 95 116, 105 116, 108 122 Z"
              fill="#fda4af"
            />
          </g>
        )}

        {/* Toothbrush Prop when mood === 'brushing' */}
        {mood === 'brushing' && (
          <g transform="translate(130, 80) rotate(-35)">
            <rect x="0" y="0" width="12" height="70" rx="6" fill="url(#brushGrad)" />
            <rect x="-3" y="-14" width="18" height="15" rx="3" fill="#ffffff" stroke="#06b6d4" strokeWidth="1.5" />
            {/* Bristles */}
            <line x1="1" y1="-14" x2="1" y2="0" stroke="#0d9488" strokeWidth="1.5" />
            <line x1="5" y1="-14" x2="5" y2="0" stroke="#06b6d4" strokeWidth="1.5" />
            <line x1="9" y1="-14" x2="9" y2="0" stroke="#0d9488" strokeWidth="1.5" />
            {/* Toothpaste blob with sparkle */}
            <ellipse cx="6" cy="-16" rx="6" ry="3.5" fill="#38bdf8" />
          </g>
        )}
      </svg>
    </motion.div>
  );
};
