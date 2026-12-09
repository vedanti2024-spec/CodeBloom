import React from 'react';

export type MascotExpression =
  | 'welcome'
  | 'happy'
  | 'thinking'
  | 'teaching'
  | 'explaining'
  | 'visualizer'
  | 'confused'
  | 'encouraging'
  | 'celebrating'
  | 'error'
  | 'sleeping'
  | 'hint'
  | 'community'
  | 'hero_thumbsup'
  | 'reading_book'
  | 'graduate';

export type MascotOutfit = 'default' | 'coder' | 'explorer' | 'scientist' | 'master';

interface CodeBloomMascotProps {
  expression?: MascotExpression;
  outfit?: MascotOutfit;
  useOutfit?: boolean;
  message?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  animate?: boolean;
  className?: string;
  bubblePosition?: 'right' | 'top' | 'bottom';
}

const SIZE_CLASSES: Record<NonNullable<CodeBloomMascotProps['size']>, string> = {
  xs: 'w-12 h-14',
  sm: 'w-20 h-24',
  md: 'w-28 h-32',
  lg: 'w-36 h-44',
  xl: 'w-44 h-52',
};

/**
 * Full-body, resolution-independent SVG artwork preserving the official CodeBloom
 * purple-blue robot character: rounded white/lavender head with cyan head sprout,
 * dark navy glossy face screen, glowing blue expressions, purple headphones,
 * cozy </> coding hoodie, full torso/legs/boots, and unlockable outfit accessories.
 */
export const MascotSvg: React.FC<{
  expression: MascotExpression;
  outfit: MascotOutfit;
  className?: string;
}> = ({ expression, outfit, className = 'w-28 h-32' }) => {
  const uid = React.useId().replace(/:/g, '');

  const hoodieMain =
    outfit === 'coder'
      ? '#1E2448'
      : outfit === 'scientist'
      ? '#F4F6FC'
      : outfit === 'explorer'
      ? '#4C339E'
      : outfit === 'master'
      ? '#5534B5'
      : '#5A42C8';

  const hoodieDark =
    outfit === 'coder'
      ? '#111530'
      : outfit === 'scientist'
      ? '#D8E0F0'
      : outfit === 'explorer'
      ? '#342073'
      : '#3D2799';

  const renderFace = () => {
    switch (expression) {
      case 'celebrating':
      case 'happy':
      case 'hero_thumbsup':
        return (
          <g stroke="#38BDF8" strokeWidth="4.2" strokeLinecap="round" fill="none">
            <path d="M72 78 C75 68, 86 68, 89 78" />
            <path d="M111 78 C114 68, 125 68, 128 78" />
            <path d="M90 88 C95 95, 105 95, 110 88" />
          </g>
        );
      case 'thinking':
      case 'hint':
        return (
          <g fill="#38BDF8" stroke="#38BDF8" strokeLinecap="round">
            <path d="M74 73 L87 77 L74 82 Z" />
            <path d="M126 73 L113 77 L126 82 Z" />
            <path d="M94 90 Q100 88 107 91" strokeWidth="3.5" fill="none" />
          </g>
        );
      case 'confused':
        return (
          <g stroke="#38BDF8" strokeLinecap="round" fill="none">
            <circle cx="81" cy="76" r="5" fill="#38BDF8" />
            <circle cx="119" cy="75" r="7" strokeWidth="3.2" />
            <circle cx="119" cy="75" r="2.5" fill="#38BDF8" />
            <path d="M92 91 Q100 86 108 91" strokeWidth="3.4" />
          </g>
        );
      case 'error':
        return (
          <g stroke="#60A5FA" strokeWidth="3.8" strokeLinecap="round" fill="none">
            <path d="M74 71 L86 81 M86 71 L74 81" stroke="#F87171" />
            <path d="M114 71 L126 81 M126 71 L114 81" stroke="#F87171" />
            <path d="M90 92 Q100 84 110 92" stroke="#F87171" />
          </g>
        );
      case 'sleeping':
        return (
          <g stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" fill="none">
            <path d="M73 77 Q80 83 87 77" />
            <path d="M113 77 Q120 83 127 77" />
            <circle cx="100" cy="89" r="3" fill="#38BDF8" />
            <text x="134" y="62" fill="#7DD3FC" fontSize="12" fontWeight="800" stroke="none">
              zZ
            </text>
          </g>
        );
      case 'teaching':
      case 'explaining':
      case 'visualizer':
      case 'welcome':
      case 'encouraging':
      case 'community':
      case 'graduate':
      default:
        return (
          <g fill="#38BDF8">
            <ellipse cx="81" cy="76" rx="6.5" ry="8" />
            <ellipse cx="119" cy="76" rx="6.5" ry="8" />
            <circle cx="83" cy="73" r="2" fill="#E0F2FE" />
            <circle cx="121" cy="73" r="2" fill="#E0F2FE" />
            <path d="M91 88 Q100 95 109 88" stroke="#38BDF8" strokeWidth="3.8" strokeLinecap="round" fill="none" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 200 230"
      className={`${className} select-none overflow-visible`}
      role="img"
      aria-label={`CodeBloom robot mascot (${outfit}, ${expression})`}
    >
      <defs>
        <radialGradient id={`head-${uid}`} cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#EBE6FA" />
          <stop offset="100%" stopColor="#C9BDEE" />
        </radialGradient>
        <linearGradient id={`visor-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0D1133" />
          <stop offset="100%" stopColor="#06081C" />
        </linearGradient>
        <linearGradient id={`hood-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={hoodieMain} />
          <stop offset="100%" stopColor={hoodieDark} />
        </linearGradient>
        <linearGradient id={`sprout-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>

      {/* Soft natural ground shadow */}
      <ellipse cx="100" cy="216" rx="46" ry="8" fill="#171936" opacity="0.14" />

      {/* Master Royal Cape behind body */}
      {outfit === 'master' && (
        <path
          d="M64 124 L38 194 Q100 204 162 194 L136 124 Z"
          fill="#DC2626"
          stroke="#991B1B"
          strokeWidth="2"
        />
      )}

      {/* Left & Right Legs + Boots (Full body!) */}
      <g>
        <rect x="74" y="176" width="20" height="24" rx="8" fill="#E4DDF7" />
        <rect x="106" y="176" width="20" height="24" rx="8" fill="#E4DDF7" />
        <path d="M68 197 Q68 189 84 189 Q96 189 96 203 L72 206 Q68 206 68 197 Z" fill="#1E1B4B" />
        <path d="M104 203 Q104 189 116 189 Q132 189 132 197 Q132 206 128 206 Z" fill="#1E1B4B" />
      </g>

      {/* Arms (animated wave or expressive gesture!) */}
      <g>
        {/* Left Arm */}
        {expression === 'welcome' || expression === 'celebrating' || expression === 'happy' ? (
          <g>
            <path d="M65 130 Q36 105 32 88" stroke={hoodieMain} strokeWidth="18" strokeLinecap="round" fill="none" />
            <circle cx="31" cy="84" r="10" fill="#ECE7FA" stroke="#C5B9E8" strokeWidth="1.5" />
          </g>
        ) : expression === 'hero_thumbsup' ? (
          <g>
            <path d="M65 132 Q42 126 38 112" stroke={hoodieMain} strokeWidth="18" strokeLinecap="round" fill="none" />
            <circle cx="38" cy="108" r="10" fill="#ECE7FA" stroke="#C5B9E8" strokeWidth="1.5" />
            <path d="M36 99 L36 90" stroke="#ECE7FA" strokeWidth="5.5" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d="M65 132 Q48 148 48 160" stroke={hoodieMain} strokeWidth="17" strokeLinecap="round" fill="none" />
            <circle cx="48" cy="164" r="9.5" fill="#ECE7FA" stroke="#C5B9E8" strokeWidth="1.5" />
          </g>
        )}

        {/* Right Arm */}
        {expression === 'celebrating' ? (
          <g>
            <path d="M135 130 Q164 105 168 88" stroke={hoodieMain} strokeWidth="18" strokeLinecap="round" fill="none" />
            <circle cx="169" cy="84" r="10" fill="#ECE7FA" stroke="#C5B9E8" strokeWidth="1.5" />
          </g>
        ) : expression === 'thinking' || expression === 'hint' ? (
          <g>
            <path d="M135 132 Q154 118 144 98" stroke={hoodieMain} strokeWidth="17" strokeLinecap="round" fill="none" />
            <circle cx="143" cy="94" r="9.5" fill="#ECE7FA" stroke="#C5B9E8" strokeWidth="1.5" />
          </g>
        ) : (
          <g>
            <path d="M135 132 Q152 148 152 160" stroke={hoodieMain} strokeWidth="17" strokeLinecap="round" fill="none" />
            <circle cx="152" cy="164" r="9.5" fill="#ECE7FA" stroke="#C5B9E8" strokeWidth="1.5" />
          </g>
        )}
      </g>

      {/* Cozy Hoodie Torso */}
      <g>
        <path
          d="M62 120 Q100 112 138 120 L144 176 Q100 186 56 176 Z"
          fill={`url(#hood-${uid})`}
          stroke="#2E1C72"
          strokeWidth="2"
        />
        {/* Hoodie collar & drawstrings */}
        <path d="M74 120 Q100 132 126 120" fill="none" stroke={hoodieDark} strokeWidth="5" strokeLinecap="round" />
        <line x1="91" y1="126" x2="91" y2="140" stroke="#DDD6FE" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="109" y1="126" x2="109" y2="140" stroke="#DDD6FE" strokeWidth="2.5" strokeLinecap="round" />
        {/* Signature </> Hoodie Emblem */}
        <text
          x="100"
          y="162"
          textAnchor="middle"
          fontFamily="monospace"
          fontWeight="800"
          fontSize="20"
          fill={outfit === 'scientist' ? '#5534B5' : '#93C5FD'}
        >
          &lt;/&gt;
        </text>
      </g>

      {/* Outfit Accessories */}
      {expression === 'reading_book' && (
        <g>
          {/* Floating Golden Lightbulb Idea Spark */}
          <g transform="translate(18, 28)">
            <circle cx="14" cy="14" r="14" fill="#FEF08A" opacity="0.45" />
            <path d="M14 5C10 5 7 8 7 11.8C7 14.2 8.4 16.3 10.6 17.4V20H17.4V17.4C19.6 16.3 21 14.2 21 11.8C21 8 18 5 14 5Z" fill="#FBBF24" />
            <rect x="11.5" y="21" width="5" height="2" rx="1" fill="#94A3B8" />
          </g>
          {/* Open Coding Book held cleanly in front */}
          <g transform="translate(50, 146)">
            <path d="M4 12 L48 2 L48 44 L4 52 Z" fill="#6540D7" stroke="#3B248E" strokeWidth="2" strokeLinejoin="round" />
            <path d="M96 12 L52 2 L52 44 L96 52 Z" fill="#7555D9" stroke="#3B248E" strokeWidth="2" strokeLinejoin="round" />
            <path d="M8 10 L47 4 L47 41 L8 47 Z" fill="#FFFFFF" />
            <path d="M92 10 L53 4 L53 41 L92 47 Z" fill="#FAF7FF" />
            <line x1="16" y1="18" x2="38" y2="15" stroke="#8B65F8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="16" y1="26" x2="36" y2="23" stroke="#C4B5FD" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="16" y1="34" x2="32" y2="32" stroke="#C4B5FD" strokeWidth="2.5" strokeLinecap="round" />
            <text x="61" y="29" fontFamily="monospace" fontWeight="800" fontSize="13" fill="#6540D7">&lt;/&gt;</text>
            <line x1="60" y1="37" x2="84" y2="39" stroke="#C4B5FD" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>
      )}
      {outfit === 'scientist' && (
        <g>
          {/* Flask in right hand */}
          <path d="M150 155 L150 144 M144 155 L156 155 L162 172 Q150 176 138 172 Z" fill="#38BDF8" opacity="0.85" stroke="#1E3A8A" strokeWidth="1.5" />
        </g>
      )}
      {outfit === 'explorer' && (
        <g>
          {/* Star Wand */}
          <line x1="154" y1="164" x2="174" y2="122" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
          <polygon
            points="176,108 180,117 190,117 182,123 185,132 176,126 167,132 170,123 162,117 172,117"
            fill="#FBBF24"
            stroke="#D97706"
            strokeWidth="1.2"
          />
        </g>
      )}

      {/* Headphones / Ear Pads */}
      <g>
        <rect x="34" y="60" width="16" height="36" rx="8" fill="#5534B5" stroke="#2E1C72" strokeWidth="2" />
        <rect x="150" y="60" width="16" height="36" rx="8" fill="#5534B5" stroke="#2E1C72" strokeWidth="2" />
        <path d="M46 66 C48 26, 152 26, 154 66" fill="none" stroke="#3B248E" strokeWidth="7" strokeLinecap="round" />
      </g>

      {/* Signature Head Sprout (always preserved!) */}
      <g>
        <ellipse cx="100" cy="34" rx="10" ry="4.5" fill="#5534B5" />
        <path d="M100 34 Q100 22 100 18" stroke="#2563EB" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M100 20 C90 10, 79 14, 83 22 C87 28, 97 25, 100 20 Z" fill={`url(#sprout-${uid})`} />
        <path d="M100 20 C110 10, 121 14, 117 22 C113 28, 103 25, 100 20 Z" fill={`url(#sprout-${uid})`} />
      </g>

      {/* Rounded Robot Head */}
      <rect
        x="45"
        y="34"
        width="110"
        height="88"
        rx="42"
        fill={`url(#head-${uid})`}
        stroke="#4338CA"
        strokeWidth="2.5"
      />
      {/* Forehead gloss */}
      <ellipse cx="82" cy="46" rx="20" ry="5.5" fill="#FFFFFF" opacity="0.7" />

      {/* Dark Digital Visor Face */}
      <rect x="57" y="51" width="86" height="56" rx="22" fill={`url(#visor-${uid})`} stroke="#312E81" strokeWidth="2" />

      {/* Glowing Blue Expression */}
      {renderFace()}

      {/* Headwear Overlays per Outfit / Expression */}
      {outfit === 'coder' && (
        <g>
          {/* Pro Coder Dark Shades */}
          <rect x="64" y="66" width="32" height="20" rx="5" fill="#0F172A" stroke="#64748B" strokeWidth="2" />
          <rect x="104" y="66" width="32" height="20" rx="5" fill="#0F172A" stroke="#64748B" strokeWidth="2" />
          <line x1="96" y1="73" x2="104" y2="73" stroke="#94A3B8" strokeWidth="2.5" />
        </g>
      )}
      {outfit === 'scientist' && (
        <g>
          {/* Safety Goggles */}
          <rect x="63" y="65" width="33" height="21" rx="8" fill="#38BDF8" fillOpacity="0.18" stroke="#93C5FD" strokeWidth="2.5" />
          <rect x="104" y="65" width="33" height="21" rx="8" fill="#38BDF8" fillOpacity="0.18" stroke="#93C5FD" strokeWidth="2.5" />
          <line x1="96" y1="74" x2="104" y2="74" stroke="#93C5FD" strokeWidth="2.5" />
        </g>
      )}
      {outfit === 'explorer' && (
        <g>
          {/* Explorer Hat */}
          <path d="M58 40 Q100 48 142 40 L122 10 Q100 4 86 24 Z" fill="#4C339E" stroke="#2E1C72" strokeWidth="2" />
          <ellipse cx="100" cy="41" rx="44" ry="7" fill="#5534B5" stroke="#2E1C72" strokeWidth="2" />
        </g>
      )}
      {(outfit === 'master' || expression === 'celebrating') && (
        <g>
          {/* Golden Crown */}
          <polygon
            points="72,38 78,16 90,28 100,12 110,28 122,16 128,38"
            fill="#FBBF24"
            stroke="#D97706"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="100" cy="27" r="3" fill="#7555D9" />
        </g>
      )}
      {expression === 'graduate' && outfit !== 'master' && (
        <g>
          {/* Graduation Cap */}
          <polygon points="100,16 144,30 100,42 56,30" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <line x1="134" y1="33" x2="138" y2="52" stroke="#FBBF24" strokeWidth="2.5" />
          <circle cx="138" cy="54" r="3" fill="#FBBF24" />
        </g>
      )}
    </svg>
  );
};

export const CodeBloomMascot: React.FC<CodeBloomMascotProps> = ({
  expression = 'happy',
  outfit = 'default',
  message,
  size = 'md',
  animate = true,
  className = '',
  bubblePosition = 'right',
}) => {
  const art = (
    <div className={`inline-flex items-center justify-center shrink-0 ${animate ? 'mascot-float' : ''}`}>
      <MascotSvg expression={expression} outfit={outfit} className={SIZE_CLASSES[size]} />
    </div>
  );

  if (!message) {
    return <div className={`inline-flex items-center justify-center ${className}`}>{art}</div>;
  }

  if (bubblePosition === 'top' || bubblePosition === 'bottom') {
    return (
      <div className={`inline-flex flex-col items-center gap-2 ${className}`}>
        {bubblePosition === 'top' && (
          <div className="bg-white dark:bg-[#222548] border border-[#E9E2FF] dark:border-[#7555D9]/40 text-[#171936] dark:text-[#F3EEFF] text-xs font-semibold px-3.5 py-2 rounded-2xl shadow-sm max-w-[260px] text-center">
            {message}
          </div>
        )}
        {art}
        {bubblePosition === 'bottom' && (
          <div className="bg-white dark:bg-[#222548] border border-[#E9E2FF] dark:border-[#7555D9]/40 text-[#171936] dark:text-[#F3EEFF] text-xs font-semibold px-3.5 py-2 rounded-2xl shadow-sm max-w-[260px] text-center">
            {message}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      {art}
      <div className="bg-white dark:bg-[#222548] border border-[#E9E2FF] dark:border-[#7555D9]/40 text-[#171936] dark:text-[#F3EEFF] text-xs sm:text-sm font-medium px-4 py-2.5 rounded-2xl shadow-sm max-w-md">
        {message}
      </div>
    </div>
  );
};
