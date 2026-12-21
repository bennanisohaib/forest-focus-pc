import React from 'react';
import { getSpeciesById } from '../../data/catalog';

interface TreeArtProps {
  speciesId: string;
  progress?: number; // 0..1
  withered?: boolean;
  size?: number;
  animate?: boolean;
}

export const TreeArt: React.FC<TreeArtProps> = ({
  speciesId,
  progress = 1,
  withered = false,
  size = 180,
  animate = false,
}) => {
  const species = getSpeciesById(speciesId);
  const clamped = Math.max(0, Math.min(1, progress));
  const stage = withered ? 'withered' : clamped < 0.2 ? 'seed' : clamped < 0.45 ? 'sprout' : clamped < 0.72 ? 'young' : 'mature';

  const primary = withered ? '#6e6259' : species.primaryColor;
  const secondary = withered ? '#4f463f' : species.secondaryColor;
  const trunk = withered ? '#473e38' : species.trunkColor;
  const accent = withered ? '#8c7d70' : species.accentColor ?? '#fcf6e4';

  const renderCanopy = () => {
    if (stage === 'seed') {
      return (
        <g>
          <ellipse cx="60" cy="96" rx="11" ry="8" fill={withered ? '#5c524a' : '#b88a58'} />
          <path d="M56 91 Q60 85 64 91" fill="none" stroke={primary} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    }
    if (stage === 'sprout') {
      return (
        <g>
          <path d="M60 98 L60 72" stroke={trunk} strokeWidth="4" strokeLinecap="round" />
          <path d="M60 82 Q44 74 42 62 Q55 62 60 76 Z" fill={primary} />
          <path d="M60 80 Q76 72 78 60 Q65 60 60 74 Z" fill={secondary} />
        </g>
      );
    }

    const scale = stage === 'young' ? 0.76 : 1;
    const tx = 60 * (1 - scale);
    const ty = 98 * (1 - scale);

    return (
      <g transform={`translate(${tx}, ${ty}) scale(${scale})`}>
        {species.id === 'pine' || species.id === 'cedar' || species.id === 'crystal' || species.id === 'cypress' ? (
          <g>
            <rect x="54" y="72" width="12" height="28" rx="4" fill={trunk} />
            <polygon points="60,12 24,52 96,52" fill={primary} />
            <polygon points="60,28 19,68 101,68" fill={secondary} />
            <polygon points="60,44 26,80 94,80" fill={primary} />
            {species.id === 'crystal' && !withered && (
              <>
                <polygon points="60,16 52,36 68,36" fill={accent} opacity="0.55" />
                <circle cx="44" cy="54" r="3" fill={accent} />
                <circle cx="76" cy="48" r="2.5" fill={accent} />
              </>
            )}
            {withered && (
              <>
                <path d="M40 50 L32 62" stroke="#3b322c" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M80 48 L90 60" stroke="#3b322c" strokeWidth="2.5" strokeLinecap="round" />
              </>
            )}
          </g>
        ) : species.id === 'bamboo' ? (
          <g>
            <rect x="47" y="28" width="6" height="72" rx="2" fill={trunk} />
            <rect x="65" y="18" width="6" height="82" rx="2" fill={secondary} />
            <rect x="56" y="42" width="6" height="58" rx="2" fill={trunk} />
            <line x1="46" y1="52" x2="54" y2="52" stroke={secondary} strokeWidth="2" />
            <line x1="64" y1="44" x2="72" y2="44" stroke={primary} strokeWidth="2" />
            <ellipse cx="40" cy="34" rx="14" ry="6" transform="rotate(-24 40 34)" fill={primary} />
            <ellipse cx="78" cy="28" rx="15" ry="6" transform="rotate(20 78 28)" fill={primary} />
            <ellipse cx="80" cy="48" rx="12" ry="5" transform="rotate(14 80 48)" fill={secondary} />
          </g>
        ) : species.id === 'mushroom' ? (
          <g>
            <path d="M48 98 Q49 62 53 56 L67 56 Q71 62 72 98 Z" fill={trunk} />
            <rect x="56" y="76" width="8" height="12" rx="4" fill={withered ? '#4f463f' : '#5e3c29'} />
            <path d="M18 60 Q20 18 60 18 Q100 18 102 60 Z" fill={primary} />
            <path d="M18 60 Q60 69 102 60 Q85 52 60 52 Q35 52 18 60 Z" fill={secondary} />
            <circle cx="42" cy="39" r="6" fill={accent} opacity="0.9" />
            <circle cx="64" cy="29" r="5" fill={accent} opacity="0.9" />
            <circle cx="79" cy="43" r="6.5" fill={accent} opacity="0.88" />
          </g>
        ) : species.id === 'willow' ? (
          <g>
            <path d="M54 99 Q55 62 58 46 L62 46 Q65 62 66 99 Z" fill={trunk} />
            <ellipse cx="60" cy="38" rx="36" ry="24" fill={secondary} />
            <ellipse cx="60" cy="34" rx="30" ry="20" fill={primary} />
            <path d="M32 42 Q26 66 28 82" stroke={primary} strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M44 46 Q39 70 42 86" stroke={secondary} strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M76 46 Q81 70 78 86" stroke={secondary} strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M88 42 Q94 66 92 82" stroke={primary} strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d="M53 99 Q55 72 56 56 L64 56 Q65 72 67 99 Z" fill={trunk} />
            <circle cx="42" cy="48" r="22" fill={secondary} />
            <circle cx="78" cy="48" r="22" fill={secondary} />
            <circle cx="60" cy="34" r="26" fill={primary} />
            <circle cx="46" cy="42" r="17" fill={primary} opacity="0.92" />
            <circle cx="74" cy="42" r="17" fill={primary} opacity="0.92" />
            {(species.id === 'sakura' || species.id === 'maple' || species.id === 'ginkgo' || species.id === 'lemon') && (
              <>
                <circle cx="48" cy="34" r="4" fill={accent} />
                <circle cx="71" cy="28" r="3.5" fill={accent} />
                <circle cx="66" cy="46" r="4.2" fill={accent} />
                <circle cx="38" cy="52" r="3.2" fill={accent} />
              </>
            )}
          </g>
        )}
      </g>
    );
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 112"
      className={animate && !withered ? 'tree-sway' : undefined}
      style={{ overflow: 'visible', filter: withered ? 'grayscale(0.35)' : undefined }}
    >
      {/* Ground shadow */}
      <ellipse cx="60" cy="100" rx="28" ry="6" fill="rgba(0,0,0,0.22)" />
      {renderCanopy()}
      {withered && stage !== 'seed' && (
        <g opacity="0.65">
          <path d="M36 96 L46 92 L42 100 Z" fill="#6e6259" />
          <path d="M78 96 L88 94 L83 101 Z" fill="#5c524a" />
        </g>
      )}
    </svg>
  );
};
