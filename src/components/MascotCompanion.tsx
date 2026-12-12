import { CharacterId, OutfitId } from '../types/app';

export type MascotMood = 'happy' | 'sad' | 'excited';

interface MascotCompanionProps {
  characterId?: CharacterId;
  mood?: MascotMood;
  outfit?: OutfitId;
  size?: number;
  fluid?: boolean;
  speech?: string;
  animate?: boolean;
  className?: string;
}

export function MascotCompanion({
  characterId = 'owl',
  mood = 'happy',
  outfit = 'none',
  size = 132,
  fluid = false,
  speech,
  animate = true,
  className = '',
}: MascotCompanionProps) {
  const isSad = mood === 'sad';
  const isExcited = mood === 'excited';

  const renderEyesAndMouth = (strokeColor: string, isBot = false) => {
    if (isBot) {
      return (
        <g>
          {/* Bot glowing screen */}
          <rect
            x="52"
            y="68"
            width="76"
            height="48"
            rx="16"
            fill="#0F172A"
            stroke="#334155"
            strokeWidth="3"
          />
          {isSad ? (
            <>
              <path d="M65 89 Q72 95 79 89" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M101 89 Q108 95 115 89" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M84 105 Q90 100 96 105" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M64 96 C61 102, 61 107, 64 107 C67 107, 67 102, 64 96 Z" fill="#38BDF8" />
            </>
          ) : isExcited ? (
            <>
              <path d="M72 80 L74.5 87 L81 89.5 L74.5 92 L72 99 L69.5 92 L63 89.5 L69.5 87 Z" fill="#4ADE80" />
              <path d="M108 80 L110.5 87 L117 89.5 L110.5 92 L108 99 L105.5 92 L99 89.5 L105.5 87 Z" fill="#4ADE80" />
              <path d="M81 103 Q90 112 99 103" stroke="#4ADE80" strokeWidth="3.8" strokeLinecap="round" fill="none" />
            </>
          ) : (
            <>
              <rect x="65" y="81" width="14" height="16" rx="7" fill="#38BDF8" />
              <rect x="101" y="81" width="14" height="16" rx="7" fill="#38BDF8" />
              <circle cx="69" cy="85" r="2.8" fill="#FFFFFF" />
              <circle cx="105" cy="85" r="2.8" fill="#FFFFFF" />
              <path d="M82 103 Q90 110 98 103" stroke="#4ADE80" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            </>
          )}
        </g>
      );
    }

    return (
      <g>
        {/* Rosy cheeks */}
        <ellipse cx="56" cy="105" rx="9" ry="5.5" fill="#FF7E9D" opacity="0.65" />
        <ellipse cx="124" cy="105" rx="9" ry="5.5" fill="#FF7E9D" opacity="0.65" />

        {isSad ? (
          <>
            <path d="M60 80 L74 75" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M120 80 L106 75" stroke={strokeColor} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M61 93 C65 98, 73 98, 77 93" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
            <path d="M103 93 C107 98, 115 98, 119 93" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
            <path
              d="M59 99 C55 106, 55 112, 59 112 C63 112, 63 106, 59 99 Z"
              fill="#59C9FF"
              stroke="#0284C7"
              strokeWidth="2"
            />
            <circle cx="58" cy="106" r="1.4" fill="white" />
            <path d="M82 114 C86 109, 94 109, 98 114" stroke={strokeColor} strokeWidth="3.8" strokeLinecap="round" />
          </>
        ) : isExcited ? (
          <>
            <circle cx="71" cy="90" r="11.5" fill="#17202E" />
            <circle cx="109" cy="90" r="11.5" fill="#17202E" />
            <path d="M71 81 L73.5 87.5 L80 90 L73.5 92.5 L71 99 L68.5 92.5 L62 90 L68.5 87.5 Z" fill="#FFFFFF" />
            <path d="M109 81 L111.5 87.5 L118 90 L111.5 92.5 L109 99 L106.5 92.5 L100 90 L106.5 87.5 Z" fill="#FFFFFF" />
            <path
              d="M80 107 Q90 121 100 107 Z"
              fill="#F43F5E"
              stroke={strokeColor}
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <>
            <circle cx="71" cy="91" r="11" fill="#FFFFFF" stroke={strokeColor} strokeWidth="3" />
            <circle cx="109" cy="91" r="11" fill="#FFFFFF" stroke={strokeColor} strokeWidth="3" />
            <circle cx="72" cy="91" r="6.8" fill="#17202E" />
            <circle cx="110" cy="91" r="6.8" fill="#17202E" />
            <circle cx="69.5" cy="88" r="2.8" fill="#FFFFFF" />
            <circle cx="107.5" cy="88" r="2.8" fill="#FFFFFF" />
            <circle cx="74.5" cy="94" r="1.3" fill="#FFFFFF" />
            <circle cx="112.5" cy="94" r="1.3" fill="#FFFFFF" />
            {characterId === 'owl' ? (
              <path
                d="M84 99 L96 99 L90 109 Z"
                fill="#F59E0B"
                stroke="#92400E"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
            ) : (
              <path
                d="M81 107 Q90 116 99 107"
                stroke={strokeColor}
                strokeWidth="3.8"
                strokeLinecap="round"
                fill="none"
              />
            )}
          </>
        )}
      </g>
    );
  };

  const renderCharacterBody = () => {
    switch (characterId) {
      case 'owl':
        return (
          <g>
            <rect x="64" y="142" width="20" height="20" rx="10" fill="#F59E0B" stroke="#78350F" strokeWidth="4.2" />
            <rect x="96" y="142" width="20" height="20" rx="10" fill="#F59E0B" stroke="#78350F" strokeWidth="4.2" />
            <path
              d={
                isExcited
                  ? 'M42 94 C18 76, 18 54, 42 66 Z'
                  : isSad
                    ? 'M42 92 C22 108, 26 138, 44 128 Z'
                    : 'M42 92 C20 96, 22 126, 44 122 Z'
              }
              fill="#26B8A6"
              stroke="#134E4A"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path
              d={
                isExcited
                  ? 'M138 94 C162 76, 162 54, 138 66 Z'
                  : isSad
                    ? 'M138 92 C158 108, 154 138, 136 128 Z'
                    : 'M138 92 C160 96, 158 126, 136 122 Z'
              }
              fill="#26B8A6"
              stroke="#134E4A"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path d="M52 60 L40 34 L72 48 Z" fill="#2DD4BF" stroke="#134E4A" strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M128 60 L140 34 L108 48 Z" fill="#2DD4BF" stroke="#134E4A" strokeWidth="4.5" strokeLinejoin="round" />
            <rect x="38" y="45" width="104" height="106" rx="50" fill="#2DD4BF" stroke="#134E4A" strokeWidth="4.5" />
            <circle cx="71" cy="91" r="21" fill="#CCFBF1" />
            <circle cx="109" cy="91" r="21" fill="#CCFBF1" />
            <ellipse cx="90" cy="126" rx="31" ry="20" fill="#F0FDFA" />
            <path d="M76 124 Q80 129 84 124 M86 131 Q90 136 94 131 M96 124 Q100 129 104 124" stroke="#5EEAD4" strokeWidth="3" strokeLinecap="round" fill="none" />
            {renderEyesAndMouth('#134E4A')}
          </g>
        );

      case 'panda':
        return (
          <g>
            <rect x="61" y="140" width="22" height="22" rx="11" fill="#1E293B" stroke="#0F172A" strokeWidth="4.2" />
            <rect x="97" y="140" width="22" height="22" rx="11" fill="#1E293B" stroke="#0F172A" strokeWidth="4.2" />
            <path
              d={isExcited ? 'M42 98 C22 86, 22 66, 38 66' : 'M42 104 C26 114, 28 130, 40 130'}
              stroke="#1E293B"
              strokeWidth="15"
              strokeLinecap="round"
            />
            <path
              d={isExcited ? 'M138 98 C158 86, 158 66, 142 66' : 'M138 104 C154 114, 152 130, 140 130'}
              stroke="#1E293B"
              strokeWidth="15"
              strokeLinecap="round"
            />
            <circle cx="52" cy="52" r="17" fill="#1E293B" stroke="#0F172A" strokeWidth="4" />
            <circle cx="128" cy="52" r="17" fill="#1E293B" stroke="#0F172A" strokeWidth="4" />
            <rect x="38" y="46" width="104" height="102" rx="50" fill="#FFFFFF" stroke="#1E293B" strokeWidth="4.5" />
            <ellipse cx="70" cy="91" rx="16" ry="14" transform="rotate(-14 70 91)" fill="#1E293B" />
            <ellipse cx="110" cy="91" rx="16" ry="14" transform="rotate(14 110 91)" fill="#1E293B" />
            <ellipse cx="90" cy="101" rx="5.5" ry="3.8" fill="#1E293B" />
            {renderEyesAndMouth('#1E293B')}
          </g>
        );

      case 'fox':
        return (
          <g>
            <path
              d="M134 128 C164 126, 172 96, 154 84 C144 78, 134 94, 134 110 Z"
              fill="#F97316"
              stroke="#7C2D12"
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <path d="M150 86 C160 88, 162 99, 154 104 L144 96 Z" fill="#FFF7ED" />
            <rect x="61" y="140" width="22" height="22" rx="11" fill="#7C2D12" stroke="#431407" strokeWidth="4" />
            <rect x="97" y="140" width="22" height="22" rx="11" fill="#7C2D12" stroke="#431407" strokeWidth="4" />
            <path
              d={isExcited ? 'M42 98 C24 88, 22 68, 36 66' : 'M42 104 C28 114, 28 128, 40 128'}
              stroke="#7C2D12"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d={isExcited ? 'M42 98 C24 88, 22 68, 36 66' : 'M42 104 C28 114, 28 128, 40 128'}
              stroke="#F97316"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <path
              d={isExcited ? 'M138 98 C156 88, 158 68, 144 66' : 'M138 104 C152 114, 152 128, 140 128'}
              stroke="#7C2D12"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d={isExcited ? 'M138 98 C156 88, 158 68, 144 66' : 'M138 104 C152 114, 152 128, 140 128'}
              stroke="#F97316"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <path d="M46 72 L40 28 L76 48 Z" fill="#F97316" stroke="#7C2D12" strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M44 43 L42 32 L54 39 Z" fill="#431407" />
            <path d="M134 72 L140 28 L104 48 Z" fill="#F97316" stroke="#7C2D12" strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M136 43 L138 32 L126 39 Z" fill="#431407" />
            <rect x="38" y="46" width="104" height="102" rx="50" fill="#FB923C" stroke="#7C2D12" strokeWidth="4.5" />
            <path d="M42 104 Q68 96 90 112 Q112 96 138 104 C136 136, 114 146, 90 146 C66 146, 44 136, 42 104 Z" fill="#FFF7ED" />
            <polygon points="86,100 94,100 90,105" fill="#431407" />
            {renderEyesAndMouth('#7C2D12')}
          </g>
        );

      case 'star':
        return (
          <g>
            <circle cx="90" cy="96" r="64" fill="#FEF08A" opacity="0.32" />
            <rect x="64" y="140" width="20" height="21" rx="10" fill="#FACC15" stroke="#A16207" strokeWidth="4.2" />
            <rect x="96" y="140" width="20" height="21" rx="10" fill="#FACC15" stroke="#A16207" strokeWidth="4.2" />
            <path
              d={isExcited ? 'M44 96 C24 84, 24 66, 38 66' : 'M44 102 C28 112, 28 126, 40 126'}
              stroke="#A16207"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d={isExcited ? 'M44 96 C24 84, 24 66, 38 66' : 'M44 102 C28 112, 28 126, 40 126'}
              stroke="#FDE047"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <path
              d={isExcited ? 'M136 96 C156 84, 156 66, 142 66' : 'M136 102 C152 112, 152 126, 140 126'}
              stroke="#A16207"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d={isExcited ? 'M136 96 C156 84, 156 66, 142 66' : 'M136 102 C152 112, 152 126, 140 126'}
              stroke="#FDE047"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <path
              d="M90 26 C99 26, 106 49, 113 54 C120 59, 144 60, 147 69 C150 78, 132 94, 130 103 C128 112, 136 135, 128 142 C120 148, 100 137, 90 137 C80 137, 60 148, 52 142 C44 135, 52 112, 50 103 C48 94, 30 78, 33 69 C36 60, 60 59, 67 54 C74 49, 81 26, 90 26 Z"
              fill="#FDE047"
              stroke="#A16207"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <ellipse cx="75" cy="58" rx="9" ry="5" transform="rotate(-25 75 58)" fill="#FEF9C3" opacity="0.85" />
            {renderEyesAndMouth('#854D0E')}
          </g>
        );

      case 'bot':
        return (
          <g>
            <line x1="90" y1="48" x2="90" y2="28" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
            <circle cx="90" cy="24" r="8" fill="#4ADE80" stroke="#15803D" strokeWidth="3.5" />
            <rect x="61" y="140" width="22" height="20" rx="8" fill="#64748B" stroke="#1E293B" strokeWidth="4" />
            <rect x="97" y="140" width="22" height="20" rx="8" fill="#64748B" stroke="#1E293B" strokeWidth="4" />
            <path
              d={isExcited ? 'M40 96 C22 86, 22 66, 36 66' : 'M40 102 C25 112, 26 126, 38 126'}
              stroke="#1E293B"
              strokeWidth="13"
              strokeLinecap="round"
            />
            <path
              d={isExcited ? 'M40 96 C22 86, 22 66, 36 66' : 'M40 102 C25 112, 26 126, 38 126'}
              stroke="#94A3B8"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d={isExcited ? 'M140 96 C158 86, 158 66, 144 66' : 'M140 102 C155 112, 154 126, 142 126'}
              stroke="#1E293B"
              strokeWidth="13"
              strokeLinecap="round"
            />
            <path
              d={isExcited ? 'M140 96 C158 86, 158 66, 144 66' : 'M140 102 C155 112, 154 126, 142 126'}
              stroke="#94A3B8"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <rect x="30" y="82" width="12" height="24" rx="5" fill="#38BDF8" stroke="#1E293B" strokeWidth="3.5" />
            <rect x="138" y="82" width="12" height="24" rx="5" fill="#38BDF8" stroke="#1E293B" strokeWidth="3.5" />
            <rect x="39" y="48" width="102" height="98" rx="34" fill="#E2E8F0" stroke="#1E293B" strokeWidth="4.5" />
            <path d="M56 56 H124" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
            <rect x="74" y="125" width="32" height="10" rx="5" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
            <rect x="77" y="128" width={isSad ? 6 : 26} height="4" rx="2" fill={isSad ? '#EF4444' : '#22C55E'} />
            {renderEyesAndMouth('#1E293B', true)}
          </g>
        );
    }
  };

  return (
    <div
      className={`inline-flex flex-col items-center select-none ${
        fluid ? 'w-full h-full justify-center' : ''
      } ${className}`}
    >
      {speech && (
        <div className="relative mb-2.5 px-4 py-2 rounded-2xl bg-white text-[#17202E] text-xs sm:text-sm font-bold shadow-[0_6px_20px_rgba(23,32,46,0.1)] border border-slate-100 max-w-[260px] sm:max-w-xs text-center text-balance">
          {speech}
          <span
            className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-3 h-3 bg-white border-r border-b border-slate-100 rotate-45"
            aria-hidden="true"
          />
        </div>
      )}

      <div className={`${animate ? 'animate-float' : ''} ${fluid ? 'w-full h-full flex items-center justify-center' : ''}`}>
        <svg
          width={fluid ? undefined : size}
          height={fluid ? undefined : size}
          viewBox="0 0 180 180"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Odak dostu karakteri"
          className={fluid ? 'w-full h-full max-w-full max-h-full block' : 'block max-w-full h-auto'}
        >
          <ellipse cx="90" cy="166" rx="42" ry="7" fill="rgba(23,32,46,0.14)" />
          {renderCharacterBody()}

          {outfit === 'headphones' && (
            <g>
              <path
                d="M40 84 C40 40, 140 40, 140 84"
                stroke="#1E293B"
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
              <rect x="27" y="75" width="16" height="28" rx="8" fill="#FF6B2B" stroke="#1E293B" strokeWidth="3.5" />
              <rect x="137" y="75" width="16" height="28" rx="8" fill="#FF6B2B" stroke="#1E293B" strokeWidth="3.5" />
              <path
                d="M52 132 Q90 144 128 132 L124 146 Q90 156 56 146 Z"
                fill="#FF6B2B"
                stroke="#1E293B"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
            </g>
          )}

          {outfit === 'beanie' && (
            <g>
              <path d="M52 58 C58 30, 122 30, 128 58 Z" fill="#1E293B" stroke="#0F172A" strokeWidth="4" />
              <rect x="49" y="52" width="82" height="13" rx="6" fill="#334155" stroke="#0F172A" strokeWidth="3.5" />
              <rect x="54" y="81" width="32" height="19" rx="5" fill="#0F172A" />
              <rect x="94" y="81" width="32" height="19" rx="5" fill="#0F172A" />
              <path d="M86 89 L94 89" stroke="#0F172A" strokeWidth="4" />
              <path d="M59 86 L67 86" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
              <path d="M99 86 L107 86" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
              <path d="M66 136 Q90 150 114 136" stroke="#FACC15" strokeWidth="5" strokeLinecap="round" fill="none" />
            </g>
          )}

          {outfit === 'shades' && (
            <g>
              <path
                d="M54 83 C54 79, 86 79, 86 83 L84 96 C83 101, 57 101, 56 96 Z"
                fill="#F59E0B"
                stroke="#78350F"
                strokeWidth="3.5"
              />
              <path
                d="M94 83 C94 79, 126 79, 126 83 L124 96 C123 101, 97 101, 96 96 Z"
                fill="#F59E0B"
                stroke="#78350F"
                strokeWidth="3.5"
              />
              <path d="M86 86 L94 86" stroke="#78350F" strokeWidth="3.5" />
              <path d="M60 87 L68 87" stroke="#FEF3C7" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M100 87 L108 87" stroke="#FEF3C7" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}

          {outfit === 'cap' && (
            <g>
              <path d="M54 57 C60 31, 120 31, 126 57 Z" fill="#A78BFA" stroke="#5B21B6" strokeWidth="3.8" />
              <path d="M46 57 Q90 47 134 57 Q90 65 46 57 Z" fill="#C4B5FD" stroke="#5B21B6" strokeWidth="3.5" />
              <circle cx="71" cy="91" r="13" fill="rgba(244,114,182,0.22)" stroke="#EC4899" strokeWidth="3.2" />
              <circle cx="109" cy="91" r="13" fill="rgba(244,114,182,0.22)" stroke="#EC4899" strokeWidth="3.2" />
              <path d="M84 91 L96 91" stroke="#EC4899" strokeWidth="3.2" />
            </g>
          )}

          {outfit === 'crown' && (
            <g>
              <path
                d="M65 53 L60 27 L77 40 L90 21 L103 40 L120 27 L115 53 Z"
                fill="#FACC15"
                stroke="#A16207"
                strokeWidth="3.8"
                strokeLinejoin="round"
              />
              <circle cx="90" cy="42" r="4" fill="#F45D86" />
              <circle cx="75" cy="44" r="3" fill="#38BDF8" />
              <circle cx="105" cy="44" r="3" fill="#22C55E" />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
