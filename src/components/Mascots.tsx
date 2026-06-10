import { motion } from "framer-motion";

type Props = { size?: number; className?: string; floating?: boolean };

export function RobotMascot({ size = 96, className = "", floating = true }: Props) {
  const Wrap = floating ? motion.div : (props: any) => <div {...props} />;
  return (
    <Wrap
      className={className}
      {...(floating
        ? { animate: { y: [0, -8, 0] }, transition: { duration: 3, repeat: Infinity, ease: "easeInOut" } }
        : {})}
    >
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bot-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#E9E5FF" />
          </linearGradient>
          <radialGradient id="bot-eye" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#7DD3FC" />
            <stop offset="1" stopColor="#0EA5E9" />
          </radialGradient>
        </defs>
        <line x1="60" y1="10" x2="60" y2="22" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" />
        <circle cx="60" cy="10" r="4" fill="#A78BFA" />
        <rect x="22" y="30" width="76" height="60" rx="22" fill="url(#bot-body)" stroke="#C4B5FD" strokeWidth="1.5" />
        <rect x="34" y="46" width="52" height="26" rx="13" fill="#0F172A" />
        <circle cx="49" cy="59" r="5.5" fill="url(#bot-eye)" />
        <circle cx="71" cy="59" r="5.5" fill="url(#bot-eye)" />
        <circle cx="50.5" cy="57.5" r="1.5" fill="white" />
        <circle cx="72.5" cy="57.5" r="1.5" fill="white" />
        <rect x="14" y="58" width="10" height="22" rx="5" fill="url(#bot-body)" stroke="#C4B5FD" strokeWidth="1.5" />
        <rect x="96" y="58" width="10" height="22" rx="5" fill="url(#bot-body)" stroke="#C4B5FD" strokeWidth="1.5" />
        <rect x="40" y="92" width="14" height="14" rx="4" fill="url(#bot-body)" stroke="#C4B5FD" strokeWidth="1.5" />
        <rect x="66" y="92" width="14" height="14" rx="4" fill="url(#bot-body)" stroke="#C4B5FD" strokeWidth="1.5" />
      </svg>
    </Wrap>
  );
}

export function StudentMascot({ size = 280, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 280 320" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <linearGradient id="hoodie" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#6D4AFF" />
        </linearGradient>
        <linearGradient id="bg-blob" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EDE9FE" />
          <stop offset="1" stopColor="#F5F3FF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="book" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#92400E" />
          <stop offset="1" stopColor="#6B2E0B" />
        </linearGradient>
      </defs>
      <path d="M30 170 Q10 90 90 50 Q190 10 240 90 Q280 170 220 240 Q160 310 90 270 Q30 240 30 170Z" fill="url(#bg-blob)" />
      <circle cx="220" cy="80" r="6" fill="#C4B5FD" />
      <circle cx="50" cy="220" r="5" fill="#DDD6FE" />
      <circle cx="240" cy="200" r="4" fill="#A78BFA" />
      {/* head */}
      <ellipse cx="140" cy="115" rx="42" ry="46" fill="#F5D0B0" />
      {/* hair */}
      <path d="M100 95 Q105 60 145 60 Q188 60 188 100 Q188 110 180 108 Q170 80 145 80 Q120 80 110 105 Q100 110 100 95Z" fill="#2D1810" />
      {/* eyes */}
      <ellipse cx="125" cy="118" rx="3" ry="4" fill="#1F2937" />
      <ellipse cx="155" cy="118" rx="3" ry="4" fill="#1F2937" />
      <path d="M127 137 Q140 145 153 137" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* body / hoodie */}
      <path d="M60 280 Q60 200 140 195 Q220 200 220 280 L220 320 L60 320 Z" fill="url(#hoodie)" />
      <path d="M115 160 Q140 175 165 160 L175 200 Q140 215 105 200 Z" fill="url(#hoodie)" />
      {/* hood */}
      <path d="M95 110 Q100 80 140 78 Q180 80 185 110 L185 135 Q140 125 95 135 Z" fill="url(#hoodie)" opacity="0.7" />
      {/* book */}
      <rect x="155" y="220" width="60" height="80" rx="4" fill="url(#book)" />
      <rect x="160" y="225" width="50" height="3" fill="#FBBF24" />
      <rect x="160" y="234" width="40" height="2" fill="#FBBF24" opacity="0.6" />
      {/* arm holding book */}
      <path d="M170 220 Q200 215 210 250 L195 260 Q180 240 165 240 Z" fill="url(#hoodie)" />
    </svg>
  );
}
