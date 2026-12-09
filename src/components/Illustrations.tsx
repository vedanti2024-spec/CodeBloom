import React from 'react';

export const CodeBloomLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-[#272A58] border border-white/15 shadow-sm">
      <svg className="absolute -top-2 right-0.5 w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
        <path d="M12 14C12 8 17 4 21 4C21 9 17 14 12 14Z" fill="#4ADE80" />
        <path d="M12 14C12 10 8 6 4 7C4 11 8 14 12 14Z" fill="#22C55E" />
      </svg>
      <span className="font-mono font-bold text-xs tracking-tighter text-[#A5B4FC]">
        &lt;/&gt;
      </span>
    </div>
    {!compact && (
      <div>
        <div className="text-[18px] font-extrabold tracking-tight text-white leading-tight">
          CodeBloom
        </div>
        <div className="text-[10px] font-medium text-[#9B9DC4] tracking-wide">
          Learn • Code • Grow
        </div>
      </div>
    )}
  </div>
);

export const SidebarFooterIllustration: React.FC = () => (
  <div className="sidebar-footer-wrap shrink-0 px-3 pb-3 pt-4 mt-auto select-none text-center relative overflow-hidden">
    <img
      src="/assets/ref/sidebar-bottom-art.png"
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[88px] object-cover object-bottom opacity-85"
    />
    <div className="relative z-10 text-[11.5px] italic font-medium text-[#D6D8F8] leading-snug drop-shadow">
      Dream Big...
      <br />
      Learn Better...
      <br />
      Grow Stronger... <span className="not-italic text-indigo-200">♡</span>
    </div>
  </div>
);

export const TopLeftLeafDecor: React.FC = () => (
  <img
    src="/assets/ref/header-corner-leaves.png"
    alt=""
    aria-hidden="true"
    className="pointer-events-none hidden md:block absolute top-0 left-0 w-14 h-12 object-contain object-left-top z-40 select-none"
  />
);

export const HeroStudentIllustration: React.FC = () => (
  <svg className="w-full max-w-[390px] h-[190px] select-none" viewBox="0 0 420 210" fill="none">
    {/* Soft ambient glow */}
    <circle cx="290" cy="95" r="85" fill="url(#heroGlow)" opacity="0.55" />
    {/* Floating code tag left */}
    <g opacity="0.55">
      <text x="16" y="64" fill="#6EE7B7" fontFamily="monospace" fontSize="22" fontWeight="700">&lt;/&gt;</text>
    </g>
    {/* Sparkles */}
    <path d="M112 36L115 44L123 47L115 50L112 58L109 50L101 47L109 44Z" fill="#FDE047" opacity="0.85" />
    <path d="M380 120L382 126L388 128L382 130L380 136L378 130L372 128L378 126Z" fill="#FDE047" opacity="0.85" />
    {/* Lightbulb */}
    <g transform="translate(262, 22)">
      <circle cx="22" cy="22" r="22" fill="#FEF08A" opacity="0.22" />
      <path d="M22 8C15.9 8 11 12.9 11 19C11 23 13.2 26.4 16.5 28.2V32H27.5V28.2C30.8 26.4 33 23 33 19C33 12.9 28.1 8 22 8Z" fill="#FDE047" />
      <rect x="17.5" y="33" width="9" height="3" rx="1.5" fill="#CBD5E1" />
      <rect x="18.5" y="37" width="7" height="2.5" rx="1.2" fill="#94A3B8" />
    </g>
    {/* Potted plant on left */}
    <g transform="translate(18, 128)">
      <path d="M18 46H42L38 66H22L18 46Z" fill="#64748B" />
      <path d="M30 46C30 30 16 20 8 22C8 34 18 46 30 46Z" fill="#22C55E" />
      <path d="M30 46C30 26 42 14 52 18C52 32 42 46 30 46Z" fill="#4ADE80" />
      <path d="M30 46C28 24 30 10 30 6C35 16 36 32 30 46Z" fill="#86EFAC" />
    </g>
    {/* Stacked books on right */}
    <g transform="translate(302, 162)">
      <rect x="0" y="18" width="72" height="12" rx="3" fill="#475569" />
      <rect x="6" y="6" width="60" height="12" rx="3" fill="#10B981" />
      <rect x="12" y="-4" width="48" height="10" rx="3" fill="#6366F1" />
    </g>
    {/* Desk */}
    <rect x="76" y="188" width="248" height="10" rx="5" fill="#EAB308" opacity="0.9" />
    {/* Student torso (hoodie) */}
    <path d="M108 188C112 142 138 118 172 118C204 118 226 142 232 188H108Z" fill="#15803D" />
    <path d="M150 120C156 138 182 138 188 120" stroke="#4ADE80" strokeWidth="3" strokeLinecap="round" />
    <text x="155" y="164" fill="#A7F3D0" fontFamily="monospace" fontSize="14" fontWeight="700">&lt;/&gt;</text>
    {/* Student head */}
    <circle cx="172" cy="84" r="26" fill="#FDBA74" />
    {/* Hair */}
    <path d="M144 82C144 58 164 46 184 52C200 56 204 72 198 86C194 72 182 64 168 68C156 71 150 78 144 82Z" fill="#1E293B" />
    <path d="M158 46C166 40 182 42 190 50" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
    {/* Friendly eyes & smile */}
    <circle cx="164" cy="84" r="2.6" fill="#0F172A" />
    <circle cx="180" cy="84" r="2.6" fill="#0F172A" />
    <path d="M167 94C171 98 177 98 181 94" stroke="#9A3412" strokeWidth="2.4" strokeLinecap="round" />
    {/* Laptop */}
    <path d="M196 130L292 122L284 184H190L196 130Z" fill="#475569" stroke="#64748B" strokeWidth="2" />
    <text x="225" y="160" fill="#38BDF8" fontFamily="monospace" fontSize="18" fontWeight="700">&lt;/&gt;</text>
    {/* Right motivational text */}
    <text x="330" y="64" fill="#E2E8F0" fontSize="16" fontWeight="700" fontStyle="italic">Code</text>
    <text x="316" y="84" fill="#E2E8F0" fontSize="15" fontWeight="600" fontStyle="italic">Your Way</text>
    <text x="318" y="104" fill="#6EE7B7" fontSize="15" fontWeight="700" fontStyle="italic">to Success</text>
    <defs>
      <radialGradient id="heroGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(290 95) rotate(90) scale(85)">
        <stop stopColor="#38BDF8" stopOpacity="0.45" />
        <stop offset="1" stopColor="#0E293B" stopOpacity="0" />
      </radialGradient>
    </defs>
  </svg>
);

export const TutorRobotIllustration: React.FC = () => (
  <svg className="w-28 h-28 select-none shrink-0" viewBox="0 0 120 120" fill="none">
    {/* Antenna */}
    <line x1="60" y1="12" x2="60" y2="24" stroke="#E0E7FF" strokeWidth="3" strokeLinecap="round" />
    <circle cx="60" cy="10" r="5" fill="#6BE59B" />
    {/* Head */}
    <rect x="28" y="24" width="64" height="44" rx="18" fill="#F8FAFC" />
    <rect x="35" y="32" width="50" height="28" rx="11" fill="#0F172A" />
    {/* Eyes & smile */}
    <circle cx="49" cy="44" r="4.5" fill="#38BDF8" />
    <circle cx="71" cy="44" r="4.5" fill="#38BDF8" />
    <path d="M53 52C56 56 64 56 67 52" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
    {/* Headphones */}
    <rect x="21" y="37" width="8" height="18" rx="4" fill="#A5B4FC" />
    <rect x="91" y="37" width="8" height="18" rx="4" fill="#A5B4FC" />
    {/* Body & laptop */}
    <rect x="36" y="72" width="48" height="26" rx="10" fill="#E0E7FF" />
    <path d="M26 88H94L88 108H32L26 88Z" fill="#FFFFFF" />
    <circle cx="60" cy="98" r="3" fill="#818CF8" />
  </svg>
);

export const TargetIllustration: React.FC = () => (
  <svg className="w-20 h-20 select-none shrink-0" viewBox="0 0 96 96" fill="none">
    <circle cx="46" cy="50" r="32" fill="#EF4444" />
    <circle cx="46" cy="50" r="23" fill="#FFFFFF" />
    <circle cx="46" cy="50" r="14" fill="#EF4444" />
    <circle cx="46" cy="50" r="6" fill="#FFFFFF" />
    <circle cx="46" cy="50" r="3" fill="#EF4444" />
    {/* Arrow */}
    <line x1="46" y1="50" x2="78" y2="18" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M72 16L82 14L80 24L72 16Z" fill="#8B5CF6" />
  </svg>
);

export const PythonBadgeIcon: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <path
      d="M23.8 6C15.6 6 16.2 9.6 16.2 9.6V13.4H24V14.6H12.9C12.9 14.6 8 14 8 22.1C8 30.2 12.3 29.9 12.3 29.9H15.2V25.9C15.2 25.9 15 21.6 19.4 21.6H26.9C26.9 21.6 31 21.7 31 17.6V10.4C31 10.4 31.6 6 23.8 6ZM19.5 8.8C20.3 8.8 21 9.5 21 10.3C21 11.1 20.3 11.8 19.5 11.8C18.7 11.8 18 11.1 18 10.3C18 9.5 18.7 8.8 19.5 8.8Z"
      fill="#3776AB"
    />
    <path
      d="M24.2 42C32.4 42 31.8 38.4 31.8 38.4V34.6H24V33.4H35.1C35.1 33.4 40 34 40 25.9C40 17.8 35.7 18.1 35.7 18.1H32.8V22.1C32.8 22.1 33 26.4 28.6 26.4H21.1C21.1 26.4 17 26.3 17 30.4V37.6C17 37.6 16.4 42 24.2 42ZM28.5 39.2C27.7 39.2 27 38.5 27 37.7C27 36.9 27.7 36.2 28.5 36.2C29.3 36.2 30 36.9 30 37.7C30 38.5 29.3 39.2 28.5 39.2Z"
      fill="#FFD43B"
    />
  </svg>
);

export const AchievementShieldIcon: React.FC<{
  color?: string;
  unlocked?: boolean;
}> = ({ color = 'gold', unlocked = true }) => {
  const palette: Record<string, { bg: string; border: string; inner: string }> = {
    gold: { bg: '#F59E0B', border: '#B45309', inner: '#FEF3C7' },
    purple: { bg: '#8B5CF6', border: '#6D28D9', inner: '#EDE9FE' },
    emerald: { bg: '#10B981', border: '#047857', inner: '#D1FAE5' },
    blue: { bg: '#38BDF8', border: '#0284C7', inner: '#E0F2FE' },
  };
  const p = palette[color] || palette.gold;
  return (
    <svg className={`w-12 h-14 ${unlocked ? '' : 'opacity-35 grayscale'}`} viewBox="0 0 56 64" fill="none">
      <path d="M28 4L50 12V30C50 45 39 55 28 60C17 55 6 45 6 30V12L28 4Z" fill={p.bg} stroke={p.border} strokeWidth="3" />
      <path d="M28 11L43 16.5V29.5C43 40.5 35.5 48 28 52C20.5 48 13 40.5 13 29.5V16.5L28 11Z" fill={p.inner} opacity="0.35" />
      <path
        d="M28 19L30.9 25L37.5 25.9L32.7 30.5L33.9 37L28 33.9L22.1 37L23.3 30.5L18.5 25.9L25.1 25L28 19Z"
        fill="#FFFFFF"
      />
    </svg>
  );
};

export const HeroCompanionScene: React.FC = () => (
  <svg className="w-full h-full select-none" viewBox="0 0 380 230" fill="none" preserveAspectRatio="xMidYMax meet">
    {/* Soft sky halo behind character */}
    <circle cx="198" cy="108" r="90" fill="url(#companionHalo)" />

    {/* Distant campus tower & dreamy pastel hills */}
    <path d="M270 185V135H282V118L298 104L314 118V135H326V185Z" fill="#B5BCF7" opacity="0.48" />
    <path d="M0 198Q95 162 195 186T380 178V230H0Z" fill="#9AA9F4" opacity="0.32" />

    {/* Stacked books on right side of desk */}
    <g transform="translate(278, 134)">
      <rect x="0" y="54" width="66" height="12" rx="3" fill="#4338CA" />
      <rect x="4" y="42" width="58" height="12" rx="3" fill="#6366F1" />
      <rect x="2" y="30" width="62" height="12" rx="3" fill="#8B5CF6" />
      <rect x="6" y="18" width="54" height="12" rx="3" fill="#A5B4FC" />
      <rect x="8" y="6" width="50" height="12" rx="3" fill="#DDD6FE" />
    </g>

    {/* Wooden desk surface */}
    <rect x="38" y="198" width="320" height="18" rx="6" fill="url(#deskGrad)" />
    <rect x="38" y="198" width="320" height="4" rx="2" fill="#9D6B53" opacity="0.55" />

    {/* Cozy coder character with purple headphones */}
    <g transform="translate(148, 18)">
      {/* Hoodie shoulders */}
      <path d="M18 180C22 132 48 112 82 112C116 112 138 132 142 180H18Z" fill="#312E81" />
      <path d="M46 116C62 136 100 136 116 116" stroke="#6366F1" strokeWidth="4" strokeLinecap="round" />
      {/* Back long wavy dark indigo hair */}
      <path d="M36 48C22 72 24 128 38 148H126C140 124 140 68 122 46C106 24 54 24 36 48Z" fill="#1E1B4B" />
      {/* Face */}
      <circle cx="80" cy="70" r="32" fill="#FFE2D4" />
      {/* Rosy blush */}
      <ellipse cx="64" cy="78" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.55" />
      <ellipse cx="96" cy="78" rx="6" ry="3.5" fill="#FDA4AF" opacity="0.55" />
      {/* Happy relaxed eyes & smile */}
      <path d="M62 68Q67 62 72 68" stroke="#1E1B4B" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M88 68Q93 62 98 68" stroke="#1E1B4B" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M74 82Q80 87 86 82" stroke="#9F1239" strokeWidth="2.2" strokeLinecap="round" />
      {/* Front bangs */}
      <path d="M47 64C50 40 70 34 84 36C102 38 114 48 113 66C102 52 90 50 80 54C68 50 56 54 47 64Z" fill="#1E1B4B" />
      {/* Leaning hand near cheek */}
      <circle cx="52" cy="94" r="10" fill="#FFE2D4" />
      {/* Glowing purple-blue headphones */}
      <path d="M44 64C44 26 116 26 116 64" stroke="#6D28D9" strokeWidth="7" strokeLinecap="round" />
      <rect x="108" y="54" width="16" height="28" rx="8" fill="url(#phoneGrad)" stroke="#3B0764" strokeWidth="2" />
      <rect x="38" y="54" width="14" height="28" rx="7" fill="url(#phoneGrad)" stroke="#3B0764" strokeWidth="2" />
    </g>

    {/* Open CodeBloom laptop on left side of desk */}
    <g transform="translate(88, 128)">
      <rect x="4" y="6" width="112" height="64" rx="8" fill="#312E81" stroke="#6366F1" strokeWidth="2.2" />
      <rect x="10" y="12" width="100" height="52" rx="5" fill="#4338CA" />
      {/* Sprout + </> badge on laptop */}
      <path d="M60 32C60 27 64 24 68 24C68 28 64 32 60 32Z" fill="#4ADE80" />
      <path d="M60 32C60 28 56 25 53 26C53 29 56 32 60 32Z" fill="#22C55E" />
      <text x="60" y="47" textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="800" fill="#E0E7FF">
        CodeBloom
      </text>
      <path d="M0 70H124L130 76H-4L0 70Z" fill="#C7D2FE" />
    </g>

    {/* Cozy sleeping orange cat curled beside laptop */}
    <g transform="translate(226, 156)">
      <ellipse cx="32" cy="30" rx="28" ry="16" fill="#FB923C" />
      <path d="M18 16Q28 22 38 16" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
      <path d="M48 34C62 32 68 20 56 16" stroke="#F97316" strokeWidth="6" strokeLinecap="round" />
      {/* Cat head & ears */}
      <circle cx="16" cy="24" r="14" fill="#FDBA74" />
      <polygon points="5,15 10,3 17,12" fill="#F97316" />
      <polygon points="18,12 25,3 28,15" fill="#F97316" />
      <path d="M9 24Q12 27 15 24" stroke="#7C2D12" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M19 24Q22 27 25 24" stroke="#7C2D12" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="17" cy="28" r="1.5" fill="#FB7185" />
    </g>

    {/* Ambient sparkles */}
    <path d="M34 42L37 49L44 52L37 55L34 62L31 55L24 52L31 49Z" fill="#FFFFFF" opacity="0.85" />
    <path d="M336 28L339 34L345 36L339 38L336 44L333 38L327 36L333 34Z" fill="#FEF08A" opacity="0.9" />

    <defs>
      <radialGradient id="companionHalo" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(198 108) rotate(90) scale(90)">
        <stop stopColor="#FFFFFF" stopOpacity="0.65" />
        <stop offset="1" stopColor="#C7D2FE" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="deskGrad" x1="38" y1="198" x2="358" y2="216" gradientUnits="userSpaceOnUse">
        <stop stopColor="#7C4A3A" />
        <stop offset="1" stopColor="#5C3226" />
      </linearGradient>
      <linearGradient id="phoneGrad" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#A78BFA" />
        <stop offset="1" stopColor="#4F46E5" />
      </linearGradient>
    </defs>
  </svg>
);

export const GraduateMascotReadingIllustration: React.FC = () => (
  <svg className="w-[144px] h-[160px] select-none shrink-0" viewBox="0 0 180 200" fill="none">
    <circle cx="92" cy="96" r="68" fill="url(#aiHalo)" opacity="0.55" />
    {/* Sparkles */}
    <path d="M32 34L34 40L40 42L34 44L32 50L30 44L24 42L30 40Z" fill="#FDE047" />
    <path d="M150 48L152 53L157 55L152 57L150 62L148 57L143 55L148 53Z" fill="#93C5FD" />
    <circle cx="44" cy="148" r="2.5" fill="#A5B4FC" />

    {/* Shadow */}
    <ellipse cx="92" cy="186" rx="44" ry="8" fill="#090C24" opacity="0.55" />

    {/* Legs & shoes */}
    <rect x="70" y="156" width="16" height="22" rx="8" fill="#1E2252" />
    <rect x="98" y="156" width="16" height="22" rx="8" fill="#1E2252" />
    <ellipse cx="78" cy="179" rx="12" ry="6" fill="#0F1336" />
    <ellipse cx="106" cy="179" rx="12" ry="6" fill="#0F1336" />

    {/* Robot torso */}
    <rect x="58" y="102" width="68" height="58" rx="22" fill="#E8EEFF" stroke="#A5B4FC" strokeWidth="2.5" />
    <rect x="66" y="110" width="52" height="44" rx="16" fill="#252A63" />

    {/* Head */}
    <rect x="44" y="42" width="96" height="66" rx="30" fill="#F4F6FF" stroke="#A5B4FC" strokeWidth="2.5" />
    <rect x="54" y="53" width="76" height="44" rx="18" fill="#0E1233" />
    {/* Glowing cyan eyes & smile */}
    <circle cx="76" cy="72" r="7" fill="#38BDF8" />
    <circle cx="108" cy="72" r="7" fill="#38BDF8" />
    <circle cx="74" cy="70" r="2.2" fill="#FFFFFF" />
    <circle cx="106" cy="70" r="2.2" fill="#FFFFFF" />
    <path d="M84 85Q92 92 100 85" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />

    {/* Headphones */}
    <rect x="35" y="61" width="11" height="28" rx="5.5" fill="#4F46E5" stroke="#C7D2FE" strokeWidth="1.5" />
    <rect x="138" y="61" width="11" height="28" rx="5.5" fill="#4F46E5" stroke="#C7D2FE" strokeWidth="1.5" />

    {/* Graduation Cap */}
    <polygon points="92,12 142,27 92,42 42,27" fill="#1D2258" stroke="#818CF8" strokeWidth="2" strokeLinejoin="round" />
    <path d="M66 34V43C66 47 78 51 92 51C106 51 118 47 118 43V34" fill="#272D70" stroke="#818CF8" strokeWidth="1.5" />
    <line x1="138" y1="28" x2="146" y2="54" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="146" cy="56" r="4" fill="#FBBF24" />

    {/* Open glowing coding book held in hands */}
    <g transform="translate(50, 122)">
      <path d="M2 12L42 2V44L2 54Z" fill="#4F46E5" stroke="#C7D2FE" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M82 12L42 2V44L82 54Z" fill="#6366F1" stroke="#C7D2FE" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M6 13L40 5V41L6 49Z" fill="#FFFFFF" />
      <path d="M78 13L44 5V41L78 49Z" fill="#EEF2FF" />
      <line x1="13" y1="21" x2="32" y2="17" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="13" y1="29" x2="30" y2="25" stroke="#A5B4FC" strokeWidth="2.5" strokeLinecap="round" />
      <text x="51" y="30" fontFamily="monospace" fontSize="11" fontWeight="800" fill="#4F46E5">&lt;/&gt;</text>
    </g>

    <defs>
      <radialGradient id="aiHalo" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(92 96) rotate(90) scale(68)">
        <stop stopColor="#6366F1" stopOpacity="0.6" />
        <stop offset="1" stopColor="#0E1338" stopOpacity="0" />
      </radialGradient>
    </defs>
  </svg>
);

export const ChallengeGiftIllustration: React.FC = () => (
  <svg className="w-16 h-16 select-none shrink-0" viewBox="0 0 80 80" fill="none">
    <ellipse cx="42" cy="70" rx="24" ry="5" fill="#E9D5FF" opacity="0.65" />
    <rect x="18" y="34" width="44" height="34" rx="7" fill="url(#giftBody)" />
    <rect x="14" y="24" width="52" height="14" rx="5" fill="url(#giftLid)" />
    <rect x="36" y="24" width="8" height="44" fill="#FDE047" />
    <path d="M40 24C34 14 22 14 24 22C26 26 34 25 40 24Z" fill="#FACC15" />
    <path d="M40 24C46 14 58 14 56 22C54 26 46 25 40 24Z" fill="#FEF08A" />
    <path d="M62 12L64 17L69 19L64 21L62 26L60 21L55 19L60 17Z" fill="#F59E0B" />
    <defs>
      <linearGradient id="giftBody" x1="18" y1="34" x2="62" y2="68" gradientUnits="userSpaceOnUse">
        <stop stopColor="#818CF8" />
        <stop offset="1" stopColor="#6D28D9" />
      </linearGradient>
      <linearGradient id="giftLid" x1="14" y1="24" x2="66" y2="38" gradientUnits="userSpaceOnUse">
        <stop stopColor="#A78BFA" />
        <stop offset="1" stopColor="#7C3AED" />
      </linearGradient>
    </defs>
  </svg>
);

export const CareerCapScrollIllustration: React.FC = () => (
  <svg className="w-24 h-20 select-none shrink-0" viewBox="0 0 110 88" fill="none">
    <path d="M10 80Q55 64 100 80V88H10Z" fill="#93C5FD" opacity="0.35" />
    {/* Rolled diploma scrolls */}
    <g transform="rotate(-12 40 62)">
      <rect x="14" y="54" width="56" height="12" rx="6" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
      <rect x="38" y="53" width="8" height="14" rx="2" fill="#EF4444" />
    </g>
    <g transform="rotate(8 68 68)">
      <rect x="36" y="60" width="56" height="12" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
      <rect x="60" y="59" width="8" height="14" rx="2" fill="#6366F1" />
    </g>
    {/* Graduation cap */}
    <polygon points="62,12 102,26 62,40 22,26" fill="#1E295B" stroke="#6366F1" strokeWidth="2" strokeLinejoin="round" />
    <path d="M40 33V43C40 47 50 51 62 51C74 51 84 47 84 43V33" fill="#273270" />
    <line x1="94" y1="27" x2="98" y2="49" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="98" cy="51" r="3.5" fill="#FBBF24" />
  </svg>
);
