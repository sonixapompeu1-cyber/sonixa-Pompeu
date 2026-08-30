import React from 'react';

interface GebalisLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTextOnly?: boolean;
  withTagline?: boolean;
}

export const GebalisLogo: React.FC<GebalisLogoProps> = ({
  className = '',
  size = 'md',
  withTagline = true,
}) => {
  const iconDimensions = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  return (
    <div id="gebalis-brand-logo" className={`flex items-center gap-3 select-none ${className}`}>
      {/* Official Gebalis 3-Houses Graphic Mark */}
      <div className={`relative flex items-center justify-center ${iconDimensions[size]} shrink-0`}>
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full drop-shadow-xs"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* TOP HOUSE (Magenta #E3067A with Speech Bubble Tail) */}
          <path
            d="M62 70V58C62 55 64 52 67 50L96 28C98.5 26 101.5 26 104 28L133 50C136 52 138 55 138 58V72C138 76 135 80 131 82L124 85C122 86 120 88 120 90V96C120 102 114 107 108 105L98 100C96 99 94 99 92 100"
            stroke="#E3067A"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Top House Windows */}
          <rect x="78" y="52" width="9" height="9" rx="1.5" fill="#E3067A" />
          <rect x="110" y="52" width="9" height="9" rx="1.5" fill="#E3067A" />

          {/* BOTTOM-LEFT HOUSE (Teal #00828A) */}
          <path
            d="M93 103V92C93 89 91 87 88 87C85 87 83 89 83 92V97L59 116C56 118 54 121 54 125V168C54 172 57 175 61 175H75C77 175 79 173 79 171V157C79 154 81 152 84 152H92C95 152 97 154 97 157V171C97 173 99 175 101 175H115C119 175 122 172 122 168V146C122 142 120 138 117 136L103 125"
            stroke="#00828A"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Bottom-Left House Windows */}
          <rect x="70" y="130" width="9" height="9" rx="1.5" fill="#00828A" />
          <rect x="98" y="130" width="9" height="9" rx="1.5" fill="#00828A" />

          {/* BOTTOM-RIGHT HOUSE (Lime Green #8CB82A) */}
          <path
            d="M125 158V126C125 122 127 119 130 117L154 98C157 96 161 96 164 98L188 117C191 119 193 122 193 126V168C193 172 190 175 186 175H172C170 175 168 173 168 171V157C168 154 166 152 163 152H155C152 152 150 154 150 157V171C150 173 148 175 146 175H132"
            stroke="#8CB82A"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Bottom-Right House Windows */}
          <rect x="141" y="122" width="9" height="9" rx="1.5" fill="#8CB82A" />
          <rect x="169" y="122" width="9" height="9" rx="1.5" fill="#8CB82A" />
        </svg>
      </div>

      {/* Brand Name Typography */}
      <div className="flex flex-col justify-center">
        <div className="flex items-center gap-1.5 leading-none">
          <span className="text-slate-900 font-black text-lg md:text-xl tracking-tight font-sans">
            Gebalis
          </span>
          {withTagline && (
            <>
              <span className="text-slate-300 font-light mx-1">|</span>
              <span className="text-[#E3067A] font-black text-sm md:text-base tracking-wider uppercase">
                VISION <span className="text-[#00828A] font-semibold text-xs md:text-sm">FLUXOS</span>
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};


