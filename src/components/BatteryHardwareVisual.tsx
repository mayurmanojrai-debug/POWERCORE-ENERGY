import { useState } from 'react';
import { BatteryCharging } from 'lucide-react';
import type { VisualVariant } from '../data/catalog';

interface BatteryHardwareVisualProps {
  variant: VisualVariant;
  imagePath?: string;
  alt: string;
  className?: string;
}

function IsometricBatteryCAD({ variant }: { variant: VisualVariant }) {
  switch (variant) {
    case 'cad_twowheeler':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg2w" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F3F5F8" />
              <stop offset="100%" stopColor="#E4E9F0" />
            </linearGradient>
            <linearGradient id="body2w" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#262E3B" />
              <stop offset="100%" stopColor="#141921" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="url(#bg2w)" />
          <ellipse cx="160" cy="192" rx="76" ry="14" fill="#171C24" fillOpacity="0.14" />
          {/* Main compact VRLA casing */}
          <rect x="100" y="72" width="120" height="114" rx="8" fill="url(#body2w)" />
          <rect x="96" y="64" width="128" height="22" rx="4" fill="#1B212B" stroke="#334155" strokeWidth="1" />
          {/* Crimson accent band */}
          <rect x="100" y="96" width="120" height="8" fill="#B51224" />
          {/* Ribs */}
          <rect x="114" y="114" width="16" height="58" rx="2" fill="#2A3240" />
          <rect x="142" y="114" width="36" height="58" rx="2" fill="#2A3240" />
          <rect x="190" y="114" width="16" height="58" rx="2" fill="#2A3240" />
          {/* Terminals */}
          <rect x="112" y="52" width="20" height="12" rx="2" fill="#B51224" />
          <rect x="116" y="48" width="12" height="5" rx="1" fill="#D4AF37" />
          <rect x="188" y="52" width="20" height="12" rx="2" fill="#334155" />
          <rect x="192" y="48" width="12" height="5" rx="1" fill="#CBD5E1" />
          <text x="160" y="147" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace" fontWeight="600">
            12V VRLA AGM
          </text>
        </svg>
      );

    case 'cad_threewheeler':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg3w" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F3F5F8" />
              <stop offset="100%" stopColor="#E4E9F0" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="url(#bg3w)" />
          <ellipse cx="160" cy="192" rx="108" ry="15" fill="#171C24" fillOpacity="0.14" />
          {/* Heavy wide monoblock */}
          <rect x="64" y="78" width="192" height="106" rx="7" fill="#19202A" />
          <rect x="58" y="68" width="204" height="22" rx="4" fill="#232C3A" stroke="#3B4758" strokeWidth="1" />
          <rect x="64" y="100" width="192" height="6" fill="#B51224" />
          {/* Handle recesses */}
          <rect x="68" y="88" width="22" height="8" rx="2" fill="#0F141B" />
          <rect x="230" y="88" width="22" height="8" rx="2" fill="#0F141B" />
          {/* Filler vent caps */}
          {[96, 122, 148, 174, 200, 224].map((cx) => (
            <circle key={cx} cx={cx} cy="78" r="5" fill="#B51224" />
          ))}
          {/* Heavy posts */}
          <rect x="74" y="54" width="14" height="14" rx="2" fill="#D4AF37" />
          <rect x="232" y="54" width="14" height="14" rx="2" fill="#94A3B8" />
          <rect x="92" y="122" width="136" height="44" rx="3" fill="#212936" stroke="#334155" strokeWidth="1" />
          <text x="160" y="148" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontFamily="monospace" fontWeight="600">
            TRACTION DEEP-CYCLE
          </text>
        </svg>
      );

    case 'cad_industrial':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="bgInd" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F3F5F8" />
              <stop offset="100%" stopColor="#E4E9F0" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="url(#bgInd)" />
          <ellipse cx="160" cy="198" rx="102" ry="13" fill="#171C24" fillOpacity="0.14" />
          {/* 3 modular 2V industrial cells */}
          {[76, 134, 192].map((x) => (
            <g key={x}>
              <rect x={x} y="60" width="52" height="130" rx="4" fill="#1D2430" stroke="#334155" strokeWidth="1" />
              <rect x={x} y="60" width="52" height="16" rx="3" fill="#2B3444" />
              <rect x={x + 6} y="86" width="40" height="88" rx="2" fill="#151A23" />
              <circle cx={x + 15} cy="54" r="5" fill="#B51224" />
              <circle cx={x + 37} cy="54" r="5" fill="#94A3B8" />
            </g>
          ))}
          {/* Copper busbar interconnect */}
          <rect x="86" y="48" width="148" height="8" rx="2" fill="#C87D55" />
          <text x="160" y="138" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace" fontWeight="600">
            2V MODULAR BANK
          </text>
        </svg>
      );

    case 'cad_ups':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="bgUps" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F3F5F8" />
              <stop offset="100%" stopColor="#E4E9F0" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="url(#bgUps)" />
          <ellipse cx="160" cy="192" rx="96" ry="13" fill="#171C24" fillOpacity="0.14" />
          {/* SMF VRLA UPS block */}
          <rect x="74" y="76" width="172" height="108" rx="6" fill="#1A2029" />
          <rect x="70" y="68" width="180" height="18" rx="3" fill="#283140" />
          <rect x="74" y="96" width="172" height="4" fill="#B51224" />
          {/* Faston / M8 top tabs */}
          <rect x="92" y="56" width="16" height="12" rx="1" fill="#B51224" />
          <rect x="212" y="56" width="16" height="12" rx="1" fill="#475569" />
          <rect x="92" y="114" width="136" height="52" rx="4" fill="#232B38" />
          <path d="M162 126L150 142H159L156 154L168 138H159L162 126Z" fill="#B51224" />
          <text x="160" y="176" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace" fontWeight="600">
            HIGH-RATE SMF VRLA
          </text>
        </svg>
      );

    case 'cad_ev_pack':
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="bgEv" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F3F5F8" />
              <stop offset="100%" stopColor="#E4E9F0" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="url(#bgEv)" />
          <ellipse cx="160" cy="194" rx="105" ry="14" fill="#171C24" fillOpacity="0.16" />
          {/* Brushed aluminum IP67 pack */}
          <rect x="62" y="66" width="196" height="118" rx="10" fill="#1E2530" stroke="#475569" strokeWidth="1.5" />
          {/* Cooling fins */}
          {[78, 92, 106, 120, 134, 148, 162].map((y) => (
            <line key={y} x1="66" y1={y} x2="254" y2={y} stroke="#2E3746" strokeWidth="3" />
          ))}
          {/* Front BMS panel */}
          <rect x="78" y="80" width="164" height="90" rx="6" fill="#141921" stroke="#334155" strokeWidth="1" />
          <rect x="78" y="80" width="6" height="90" rx="2" fill="#B51224" />
          {/* HV Orange Connector */}
          <rect x="98" y="102" width="38" height="44" rx="4" fill="#EA580C" />
          <circle cx="117" cy="124" r="10" fill="#171C24" />
          {/* CAN port */}
          <rect x="196" y="108" width="26" height="26" rx="4" fill="#2A3342" stroke="#475569" />
          <text x="160" y="156" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="monospace" fontWeight="600">
            IP67 LFP TRACTION · CAN 2.0
          </text>
        </svg>
      );

    case 'cad_genset':
    default:
      return (
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="bgGen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F3F5F8" />
              <stop offset="100%" stopColor="#E4E9F0" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="url(#bgGen)" />
          <ellipse cx="160" cy="194" rx="112" ry="14" fill="#171C24" fillOpacity="0.15" />
          <rect x="56" y="72" width="208" height="114" rx="6" fill="#181E27" />
          <rect x="52" y="64" width="216" height="20" rx="4" fill="#252E3C" />
          <rect x="56" y="96" width="208" height="7" fill="#B51224" />
          <rect x="76" y="48" width="18" height="16" rx="2" fill="#D4AF37" />
          <rect x="226" y="48" width="18" height="16" rx="2" fill="#94A3B8" />
          <rect x="76" y="118" width="168" height="50" rx="3" fill="#202835" />
          <text x="160" y="147" textAnchor="middle" fill="#CBD5E1" fontSize="10.5" fontFamily="monospace" fontWeight="600">
            HEAVY CRANKING GENSET
          </text>
        </svg>
      );
  }
}

export function BatteryHardwareVisual({
  variant,
  imagePath,
  alt,
  className = '',
}: BatteryHardwareVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (imagePath && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#EEF2F6] dark:bg-[#1B222D] ${className}`}>
        <img
          src={imagePath}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (imagePath && imgError) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#E8EDF2] to-[#DCE3EC] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <BatteryCharging className="w-10 h-10 text-[#B51224] mb-2" />
        <span className="text-xs font-medium text-[#5B6470]">{alt}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#EEF2F6] dark:bg-[#1B222D] ${className}`}>
      <IsometricBatteryCAD variant={variant} />
    </div>
  );
}
