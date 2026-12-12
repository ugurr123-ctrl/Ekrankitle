import { Flame } from 'lucide-react';
import { CharacterId, OutfitId, WorldId } from '../types/app';
import { WORLDS } from '../data/defaults';
import { MascotCompanion, MascotMood } from './MascotCompanion';

interface WorldSceneProps {
  characterId?: CharacterId;
  worldId: WorldId;
  outfitId: OutfitId;
  mood?: MascotMood;
  streakDays?: number;
  compact?: boolean;
  desolate?: boolean;
  mascotSize?: number;
  topRightAction?: React.ReactNode;
}

export function WorldScene({
  characterId = 'owl',
  worldId,
  outfitId,
  mood = 'happy',
  streakDays,
  compact = false,
  desolate = false,
  mascotSize = 148,
  topRightAction,
}: WorldSceneProps) {
  const world = WORLDS.find((w) => w.id === worldId) ?? WORLDS[0];
  const isNoir = !desolate && world.id === 'noir';
  const isOcean = !desolate && world.id === 'ocean';
  const isSakura = !desolate && world.id === 'sakura';

  const bgGradient = desolate
    ? 'linear-gradient(180deg, #C7D9E4 0%, #DDD7C7 55%, #CFC6B4 100%)'
    : `linear-gradient(180deg, ${world.skyTop} 0%, ${world.skyBottom} 100%)`;

  return (
    <div
      className={`relative w-full overflow-hidden select-none ${
        compact ? 'h-56 sm:h-64 rounded-[28px]' : 'h-72 sm:h-80 rounded-[32px]'
      }`}
      style={{ background: bgGradient }}
    >
      {/* Background Celestial & Scenery SVG */}
      <svg
        viewBox="0 0 600 320"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {isNoir ? (
          <>
            {/* Twinkling stars */}
            {[
              [62, 42, 2.2],
              [140, 28, 1.8],
              [230, 56, 2.5],
              [370, 34, 2],
              [440, 62, 1.6],
              [540, 48, 2.4],
              [95, 92, 1.5],
              [495, 102, 1.8],
            ].map(([cx, cy, r], i) => (
              <circle key={i} cx={cx} cy={cy} r={r} fill="#FFFFFF" opacity="0.75" />
            ))}
            {/* Crescent moon */}
            <path
              d="M492 34 A30 30 0 1 0 526 78 A24 24 0 1 1 492 34 Z"
              fill="#F8FAFC"
              opacity="0.92"
            />
            {/* Minimalist Noir skyline */}
            <rect x="20" y="130" width="54" height="190" fill="#181E29" />
            <rect x="86" y="102" width="66" height="218" fill="#141923" />
            <rect x="462" y="114" width="64" height="206" fill="#141923" />
            <rect x="536" y="140" width="50" height="180" fill="#181E29" />
            {/* Warm lit windows */}
            {[
              [34, 148],
              [52, 148],
              [34, 170],
              [102, 122],
              [122, 122],
              [102, 146],
              [122, 168],
              [478, 134],
              [500, 134],
              [478, 158],
              [550, 158],
            ].map(([x, y], i) => (
              <rect
                key={i}
                x={x}
                y={y}
                width="7"
                height="10"
                rx="1.5"
                fill="#FDE68A"
                opacity="0.78"
              />
            ))}
          </>
        ) : desolate ? (
          <>
            {/* Pale sun & dry silhouettes */}
            <circle cx="485" cy="68" r="32" fill="#FDE68A" opacity="0.65" />
            <path d="M0 220 Q160 185 320 212 T600 198 L600 320 L0 320 Z" fill="#C4B9A5" />
            {/* Bare dry trees */}
            <g stroke="#7A624E" strokeWidth="6" strokeLinecap="round">
              <path d="M72 225 L72 155 M72 185 L48 164 M72 175 L96 154" />
              <path d="M525 220 L525 148 M525 182 L498 162 M525 170 L548 152" />
            </g>
          </>
        ) : (
          <>
            {/* Warm glowing sun */}
            <circle cx="490" cy="66" r="46" fill="#FEF08A" opacity="0.32" />
            <circle cx="490" cy="66" r="28" fill="#FDE047" />

            {/* Soft floating clouds */}
            <g className="animate-cloud" fill="#FFFFFF" opacity="0.68">
              <ellipse cx="110" cy="76" rx="44" ry="18" />
              <ellipse cx="88" cy="72" rx="24" ry="15" />
              <ellipse cx="132" cy="74" rx="22" ry="13" />

              <ellipse cx="380" cy="96" rx="38" ry="15" />
              <ellipse cx="362" cy="92" rx="20" ry="13" />
            </g>

            {/* Ocean bubbles if ocean */}
            {isOcean && (
              <g fill="none" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.55">
                <circle cx="120" cy="195" r="14" />
                <circle cx="152" cy="168" r="8" />
                <circle cx="468" cy="182" r="16" />
                <circle cx="438" cy="155" r="9" />
              </g>
            )}

            {/* Sakura petals if sakura */}
            {isSakura && (
              <g fill="#F472B6" opacity="0.72">
                <ellipse cx="145" cy="90" rx="6" ry="3.5" transform="rotate(-25 145 90)" />
                <ellipse cx="220" cy="60" rx="5" ry="3" transform="rotate(20 220 60)" />
                <ellipse cx="420" cy="115" rx="6" ry="3.5" transform="rotate(-15 420 115)" />
                <ellipse cx="495" cy="145" rx="5" ry="3" transform="rotate(30 495 145)" />
              </g>
            )}

            {/* Distant hills */}
            <path
              d="M0 245 Q150 198 300 232 T600 222 L600 320 L0 320 Z"
              fill={world.hillBack}
              opacity="0.45"
            />
          </>
        )}

        {/* Floating Hero Island Platform */}
        {!desolate && (
          <g>
            {/* Island underside */}
            <path
              d="M155 248 Q300 315 445 248 L430 232 L170 232 Z"
              fill={world.islandRim}
            />
            {/* Island grassy/obsidian top */}
            <ellipse
              cx="300"
              cy="238"
              rx="156"
              ry="34"
              fill={world.islandTop}
              stroke={isNoir ? '#3B4558' : 'rgba(255,255,255,0.45)'}
              strokeWidth="3"
            />

            {/* Decorative wildflowers / Noir crystals */}
            {isNoir ? (
              <g>
                <polygon points="186,232 198,178 212,232" fill="#2D3648" stroke="#64748B" strokeWidth="1.5" />
                <polygon points="392,232 406,184 420,232" fill="#2D3648" stroke="#64748B" strokeWidth="1.5" />
                <circle cx="232" cy="246" r="5" fill="#FFFFFF" />
                <circle cx="232" cy="246" r="2" fill="#FACC15" />
                <circle cx="372" cy="244" r="5" fill="#FFFFFF" />
                <circle cx="372" cy="244" r="2" fill="#FACC15" />
              </g>
            ) : (
              <g>
                {[
                  [195, 232, '#F45D86'],
                  [222, 246, '#FACC15'],
                  [246, 224, '#A78BFA'],
                  [358, 224, '#38BDF8'],
                  [382, 244, '#F45D86'],
                  [408, 230, '#FACC15'],
                ].map(([cx, cy, color], idx) => (
                  <g key={idx}>
                    <circle cx={cx as number} cy={cy as number} r="7" fill={color as string} />
                    <circle cx={cx as number} cy={cy as number} r="2.8" fill="#FFFFFF" />
                  </g>
                ))}
              </g>
            )}
          </g>
        )}
      </svg>

      {/* Top Left Streak Flame Badge */}
      {typeof streakDays === 'number' && !desolate && (
        <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-10 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm shadow-sm border border-white/60">
          <Flame className="w-4 h-4 text-orange-500 fill-orange-500 shrink-0" />
          <span className="font-display font-extrabold text-xs sm:text-sm text-orange-600 tabular-nums">
            {streakDays}
          </span>
        </div>
      )}

      {/* Optional Top Right Action */}
      {topRightAction && (
        <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-10 max-w-[65%]">
          {topRightAction}
        </div>
      )}

      {/* Mascot centered on the floating island with safe bottom clearance */}
      <div
        className={`absolute inset-x-0 z-10 flex justify-center pointer-events-none ${
          compact ? 'bottom-3 sm:bottom-4' : 'bottom-8 sm:bottom-9'
        }`}
      >
        <MascotCompanion characterId={characterId} mood={mood} outfit={outfitId} size={mascotSize} />
      </div>
    </div>
  );
}
