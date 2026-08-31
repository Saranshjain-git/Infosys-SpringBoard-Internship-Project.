import React from 'react';

export const LogoMark = ({ size = 36 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <path d="M24 3L6 10.5V23C6 33.8 14.1 43.9 24 47C33.9 43.9 42 33.8 42 23V10.5L24 3Z"
      fill="#2F6F5E" fillOpacity="0.12" stroke="#2F6F5E" strokeWidth="1.8" strokeLinejoin="round" />
    <rect x="16" y="13" width="16" height="20" rx="2.5" fill="#2F6F5E" fillOpacity="0.18" />
    <path d="M20 19h8M20 23h8M20 27h5" stroke="#2F6F5E" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="13" cy="12" r="2.5" fill="#D4A373" />
    <circle cx="35" cy="12" r="2.5" fill="#D4A373" />
    <path d="M13 12 L16 16" stroke="#D4A373" strokeWidth="1.2" opacity="0.6" />
    <path d="M35 12 L32 16" stroke="#D4A373" strokeWidth="1.2" opacity="0.6" />
    <circle cx="24" cy="9" r="1.5" fill="#D4A373" fillOpacity="0.7" />
  </svg>
);

export const LogoBrand = ({ dark = false, size = "md" }: { dark?: boolean; size?: "sm" | "md" | "lg" }) => {
  const sizes = { sm: 28, md: 36, lg: 44 };
  const textSizes = { sm: "text-base", md: "text-lg", lg: "text-xl" };
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark size={sizes[size]} />
      <div className="text-left">
        <div className={`${textSizes[size]} font-bold leading-tight ${dark ? "text-white" : "text-[#1C3530]"}`}>
          PolicyGPT<span className="text-[#D4A373]"> AI</span>
        </div>
        {size !== "sm" && <div className={`text-[10px] ${dark ? "text-white/60" : "text-[#6B8C82]"} leading-tight font-medium tracking-wide`}>Gov Policy Intelligence</div>}
      </div>
    </div>
  );
};
