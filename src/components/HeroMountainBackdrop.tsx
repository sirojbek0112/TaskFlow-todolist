import React from 'react';

export const HeroMountainBackdrop: React.FC = () => {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 h-[370px] sm:h-[395px] overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Atmospheric Twilight Sky Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#5B5BD6] via-[#7A63D8] to-[#D894D1] dark:from-[#1B184B] dark:via-[#2A1D5E] dark:to-[#452767]" />

      {/* Warm Sunrise / Sunset Glow on Right */}
      <div className="absolute -top-12 right-[8%] w-80 h-80 rounded-full bg-gradient-to-br from-amber-200/80 via-pink-300/45 to-transparent blur-3xl dark:opacity-50" />
      <div className="absolute top-10 left-[18%] w-96 h-64 rounded-full bg-sky-300/25 blur-3xl dark:opacity-20" />

      {/* Layered Mountain Silhouettes & Cloud Wisps SVG */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id="cloudGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF7ED" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#F5D0FE" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="mtnFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4F4698" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#312E81" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="mtnMain" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B3A7A" />
            <stop offset="55%" stopColor="#262559" />
            <stop offset="100%" stopColor="#1B1A43" />
          </linearGradient>
          <linearGradient id="mtnSnow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#C7D2FE" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="mistFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DDD6FE" stopOpacity="0" />
            <stop offset="100%" stopColor="#DDD6FE" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Soft Cloud Shapes */}
        <path
          d="M680,120 Q740,70 820,100 Q890,50 970,95 Q1050,65 1120,115 Q1210,85 1290,130 L1440,140 L1440,240 L640,240 Z"
          fill="url(#cloudGlow)"
        />

        {/* Far Mountain Range */}
        <path
          d="M0,295 L180,235 L330,275 L510,205 L660,255 L825,170 L975,245 L1145,195 L1310,245 L1440,210 L1440,420 L0,420 Z"
          fill="url(#mtnFar)"
        />

        {/* Main Center-Right Snow Peak */}
        <path
          d="M360,360 L585,230 L680,275 L845,148 L1015,260 L1145,220 L1340,310 L1440,285 L1440,420 L340,420 Z"
          fill="url(#mtnMain)"
        />
        {/* Snow Highlight on Main Peak */}
        <path
          d="M845,148 L925,208 L885,212 L862,190 L838,218 L810,204 L782,226 L755,222 Z"
          fill="url(#mtnSnow)"
        />
        <path
          d="M585,230 L635,260 L608,264 L585,248 L558,268 Z"
          fill="url(#mtnSnow)"
          opacity="0.7"
        />

        {/* Left Foreground Ridge */}
        <path
          d="M0,265 L140,220 L295,295 L470,260 L620,340 L620,420 L0,420 Z"
          fill="#242154"
          opacity="0.88"
        />

        {/* Soft Bottom Mist Blending into Canvas */}
        <rect
          x="0"
          y="290"
          width="1440"
          height="130"
          className="fill-[#E4E3FA] dark:fill-[#0B0E1D]"
          style={{
            maskImage: 'linear-gradient(to bottom, transparent, black)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent, black)',
          }}
        />
      </svg>

      {/* Bottom Seamless Fade */}
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent via-[#DFDEF9]/75 to-[#E5E4FA] dark:via-[#0B0E1D]/80 dark:to-[#0B0E1D]" />
    </div>
  );
};
