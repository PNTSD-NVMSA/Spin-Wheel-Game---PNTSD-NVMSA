import React from 'react';
import { SLICE_ANGLE, WHEEL_CATEGORIES } from '../data/categories';
import type { CategoryId } from '../types/game';
import { describeWedgePath, polarToCartesian } from '../utils/wheelMath';

interface WheelSVGProps {
  rotation: number;
  flapperAngle?: number;
  isSpinning?: boolean;
  highlightSliceIndex?: number | null;
  onHubClick?: () => void;
  interactive?: boolean;
  showStand?: boolean;
  className?: string;
}

const CX = 250;
const CY = 274;
const OUTER_FRAME_R = 224;
const WEDGE_R = 200;
const HUB_R = 60;
const PEG_R = 203;
const RIVET_R = 212;

function SliceIcon({
  categoryId,
  color,
}: {
  categoryId: CategoryId;
  color: string;
}) {
  switch (categoryId) {
    case 'question':
      // Crisp question mark emblem
      return (
        <g stroke={color} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="0" cy="0" r="19" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2.6" />
          <path d="M-5.5 -6.5a6.2 6.2 0 1 1 8.8 5.6c-2.2 1.1-3.3 2.5-3.3 4.8" strokeWidth="3.2" />
          <circle cx="0" cy="10.2" r="2" fill={color} stroke="none" />
        </g>
      );
    case 'challenge':
      // Crisp lightning bolt challenge badge
      return (
        <g>
          <circle cx="0" cy="0" r="19" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2.6" />
          <path
            d="M2 -12 L-8 2 H0.5 L-2 12 L8.5 -2 H0 Z"
            fill={color}
            stroke={color}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      );
    case 'sentence':
      // Crisp pen & lines icon (dark ink on bright yellow wedge)
      return (
        <g stroke={color} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="0" cy="0" r="19" fill={color} fillOpacity="0.1" stroke={color} strokeWidth="2.6" />
          <path d="M-7 8 L-5.5 2 L4.5 -8 A2.1 2.1 0 0 1 7.5 -5 L-2.5 5 Z" fill={color} fillOpacity="0.2" />
          <path d="M-7 8 L-1 6.5" />
          <line x1="-8" y1="11.5" x2="8.5" y2="11.5" strokeWidth="2.5" />
        </g>
      );
    case 'idea':
      // Crisp lightbulb icon
      return (
        <g stroke={color} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="0" cy="0" r="19" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2.6" />
          <path
            d="M-5.5 4.5 C-7.5 2.5 -8.5 0 -8.5 -2.8 A8.5 8.5 0 1 1 8.5 -2.8 C8.5 0 7.5 2.5 5.5 4.5 L4.5 7.5 H-4.5 Z"
            fill={color}
            fillOpacity="0.22"
          />
          <line x1="-3.5" y1="11" x2="3.5" y2="11" strokeWidth="2.5" />
          <line x1="0" y1="-15.5" x2="0" y2="-13.5" strokeWidth="2.1" />
        </g>
      );
    case 'second_chance':
      // Crisp circular repeat arrows icon
      return (
        <g stroke={color} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="0" cy="0" r="19" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2.6" />
          <path d="M-8.5 -1.5 A8.8 8.8 0 0 1 7.2 -6" />
          <polyline points="2.5,-7.5 7.8,-6.2 6.5,-1" />
          <path d="M8.5 1.5 A8.8 8.8 0 0 1 -7.2 6" />
          <polyline points="-2.5,7.5 -7.8,6.2 -6.5,1" />
        </g>
      );
    case 'prize':
      // Crisp gift box icon
      return (
        <g stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="0" cy="0" r="19" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2.6" />
          <rect x="-9" y="-2" width="18" height="12" rx="1.6" fill={color} fillOpacity="0.2" />
          <rect x="-10.5" y="-6.5" width="21" height="4.8" rx="1.2" fill={color} fillOpacity="0.3" />
          <line x1="0" y1="-6.5" x2="0" y2="10" strokeWidth="2.4" />
          <path d="M0 -6.5 C-2 -11.5 -7.5 -11.5 -5.5 -6.5 Z" fill={color} />
          <path d="M0 -6.5 C2 -11.5 7.5 -11.5 5.5 -6.5 Z" fill={color} />
        </g>
      );
  }
}

export const WheelSVG: React.FC<WheelSVGProps> = ({
  rotation,
  flapperAngle = 0,
  isSpinning = false,
  highlightSliceIndex = null,
  onHubClick,
  interactive = true,
  showStand = true,
  className = '',
}) => {
  const sunburstRayCount = 16;
  const sunburstStep = 360 / sunburstRayCount;

  return (
    <svg
      viewBox="0 0 500 540"
      className={`select-none ${className}`}
      role="img"
      aria-label="عجلة التحديات الدوارة المقسمة إلى ست فئات"
    >
      <defs>
        {/* Wedge radial gradients for tactile physical depth */}
        {WHEEL_CATEGORIES.map((cat) => (
          <radialGradient
            key={cat.id}
            id={`grad-wedge-${cat.id}`}
            cx="50%"
            cy="50%"
            r="56%"
          >
            <stop offset="0%" stopColor={cat.gradientStart} />
            <stop offset="72%" stopColor={cat.color} />
            <stop offset="100%" stopColor={cat.gradientEnd} />
          </radialGradient>
        ))}

        {/* Outer wooden/metal rim gradient */}
        <linearGradient id="rim-outer-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2A303C" />
          <stop offset="50%" stopColor="#141820" />
          <stop offset="100%" stopColor="#0D1016" />
        </linearGradient>

        {/* Brass/wooden peg dowel gradient */}
        <radialGradient id="peg-grad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="55%" stopColor="#D69E4B" />
          <stop offset="100%" stopColor="#85581A" />
        </radialGradient>

        {/* Metallic silver center bolt */}
        <radialGradient id="bolt-grad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#475569" />
        </radialGradient>

        {/* Soft specular sheen over wheel face */}
        <linearGradient id="face-sheen" x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
        </linearGradient>

        {/* Flapper red pointer gradient */}
        <linearGradient id="pointer-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="55%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>

        {/* Soft shadow behind wheel */}
        <filter id="wheel-soft-shadow" x="-12%" y="-10%" width="124%" height="128%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#0F172A" floodOpacity="0.24" />
        </filter>
        <filter id="pointer-shadow" x="-30%" y="-20%" width="160%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#0F172A" floodOpacity="0.38" />
        </filter>
      </defs>

      {/* Subtle physical tabletop stand base (inspired by attached reference wheel) */}
      {showStand && (
        <g aria-hidden="true">
          <rect
            x="170"
            y="494"
            width="160"
            height="28"
            rx="8"
            fill="#181C24"
          />
          <rect
            x="176"
            y="496"
            width="148"
            height="6"
            rx="3"
            fill="#334155"
            opacity="0.6"
          />
          <rect
            x="236"
            y="472"
            width="28"
            height="28"
            fill="#11151C"
          />
          <ellipse cx="250" cy="524" rx="115" ry="7" fill="#0F172A" opacity="0.14" />
        </g>
      )}

      {/* Main Circular Wheel Assembly */}
      <g filter="url(#wheel-soft-shadow)">
        {/* Fixed dark outer bezel */}
        <circle cx={CX} cy={CY} r={OUTER_FRAME_R} fill="url(#rim-outer-grad)" />
        {/* Crisp inner bevel ring */}
        <circle
          cx={CX}
          cy={CY}
          r={OUTER_FRAME_R - 5}
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.1"
          strokeWidth="2"
        />
        <circle
          cx={CX}
          cy={CY}
          r={WEDGE_R + 2}
          fill="#0B0E14"
        />

        {/* Rotating wheel disc */}
        <g
          transform={`rotate(${rotation} ${CX} ${CY})`}
          style={{ willChange: 'transform' }}
        >
          {/* 6 Colored Wedges */}
          {WHEEL_CATEGORIES.map((cat, idx) => {
            const startAngle = idx * SLICE_ANGLE;
            const endAngle = startAngle + SLICE_ANGLE;
            const centerAngle = startAngle + SLICE_ANGLE / 2;
            const isHighlighted = highlightSliceIndex === idx;

            const iconPos = polarToCartesian(CX, CY, 152, centerAngle);
            const textLine1Pos = polarToCartesian(CX, CY, 108, centerAngle);
            const textLine2Pos = polarToCartesian(CX, CY, 86, centerAngle);

            return (
              <g key={cat.id}>
                <path
                  d={describeWedgePath(CX, CY, WEDGE_R, startAngle, endAngle)}
                  fill={`url(#grad-wedge-${cat.id})`}
                  stroke="#141820"
                  strokeWidth="5.5"
                  strokeLinejoin="round"
                />

                {/* Winning highlight glow when stopped */}
                {isHighlighted && (
                  <path
                    d={describeWedgePath(CX, CY, WEDGE_R, startAngle, endAngle)}
                    fill="#FFFFFF"
                    fillOpacity="0.22"
                    stroke="#FFFFFF"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />
                )}

                {/* Slice Icon oriented outward from center */}
                <g transform={`translate(${iconPos.x.toFixed(2)}, ${iconPos.y.toFixed(2)}) rotate(${centerAngle})`}>
                  <SliceIcon categoryId={cat.id} color={cat.textColor} />
                </g>

                {/* Crisp Two-Line Arabic Category Label */}
                <g transform={`translate(${textLine1Pos.x.toFixed(2)}, ${textLine1Pos.y.toFixed(2)}) rotate(${centerAngle})`}>
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={cat.textColor}
                    fontFamily="Alexandria, Cairo, sans-serif"
                    fontWeight="800"
                    fontSize="19.5"
                    style={{
                      textShadow:
                        cat.textColor === '#FFFFFF'
                          ? '0 1.5px 3px rgba(0,0,0,0.28)'
                          : 'none',
                    }}
                  >
                    {cat.labelLines[0]}
                  </text>
                </g>
                <g transform={`translate(${textLine2Pos.x.toFixed(2)}, ${textLine2Pos.y.toFixed(2)}) rotate(${centerAngle})`}>
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={cat.textColor}
                    fontFamily="Alexandria, Cairo, sans-serif"
                    fontWeight="800"
                    fontSize="18.5"
                    style={{
                      textShadow:
                        cat.textColor === '#FFFFFF'
                          ? '0 1.5px 3px rgba(0,0,0,0.28)'
                          : 'none',
                    }}
                  >
                    {cat.labelLines[1]}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Subtle glossy physical sheen over all slices */}
          <circle
            cx={CX}
            cy={CY}
            r={WEDGE_R}
            fill="url(#face-sheen)"
            pointerEvents="none"
          />

          {/* 6 Tactile Brass/Wood Pegs right on slice dividers */}
          {WHEEL_CATEGORIES.map((cat, idx) => {
            const angle = idx * SLICE_ANGLE;
            const peg = polarToCartesian(CX, CY, PEG_R, angle);
            const rivetAngle = angle + SLICE_ANGLE / 2;
            const rivet = polarToCartesian(CX, CY, RIVET_R, rivetAngle);
            return (
              <g key={`peg-${cat.id}`}>
                {/* Smaller mid-wedge brass rim stud */}
                <circle
                  cx={rivet.x}
                  cy={rivet.y}
                  r="4"
                  fill="#FDE68A"
                  fillOpacity="0.85"
                  stroke="#181C24"
                  strokeWidth="1.2"
                />
                {/* Prominent wooden/brass flapper peg at divider */}
                <circle
                  cx={peg.x}
                  cy={peg.y}
                  r="8"
                  fill="#0F172A"
                  opacity="0.35"
                  transform={`translate(0, 2)`}
                />
                <circle
                  cx={peg.x}
                  cy={peg.y}
                  r="7.5"
                  fill="url(#peg-grad)"
                  stroke="#181C24"
                  strokeWidth="2.2"
                />
              </g>
            );
          })}

          {/* Classic Red-and-Cream Sunburst Center Hub (inspired by attached reference wheel) */}
          <g>
            <circle cx={CX} cy={CY} r={HUB_R + 4} fill="#141820" />
            {Array.from({ length: sunburstRayCount }).map((_, i) => (
              <path
                key={i}
                d={describeWedgePath(
                  CX,
                  CY,
                  HUB_R,
                  i * sunburstStep,
                  (i + 1) * sunburstStep
                )}
                fill={i % 2 === 0 ? '#D62828' : '#FFF8E7'}
              />
            ))}
            {/* Four subtle golden star accents inside the sunburst */}
            {[45, 135, 225, 315].map((ang) => {
              const p = polarToCartesian(CX, CY, 44, ang);
              return (
                <path
                  key={`star-${ang}`}
                  d="M0,-5.5 L1.5,-1.6 L5.6,-1.6 L2.3,0.9 L3.5,4.9 L0,2.5 L-3.5,4.9 L-2.3,0.9 L-5.6,-1.6 L-1.5,-1.6 Z"
                  fill="#FACC15"
                  stroke="#141820"
                  strokeWidth="0.9"
                  transform={`translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)})`}
                />
              );
            })}
            <circle
              cx={CX}
              cy={CY}
              r={HUB_R}
              fill="none"
              stroke="#141820"
              strokeWidth="4"
            />
          </g>
        </g>

        {/* Stationary Upright Center Spin Cap (always readable right-side up!) */}
        <g
          onClick={() => {
            if (interactive && !isSpinning && onHubClick) {
              onHubClick();
            }
          }}
          style={{
            cursor: interactive && !isSpinning && onHubClick ? 'pointer' : 'default',
          }}
          role={interactive && onHubClick ? 'button' : undefined}
          tabIndex={interactive && onHubClick && !isSpinning ? 0 : undefined}
          aria-label={interactive && onHubClick ? 'أدر العجلة' : undefined}
          onKeyDown={(e) => {
            if (
              interactive &&
              !isSpinning &&
              onHubClick &&
              (e.key === 'Enter' || e.key === ' ')
            ) {
              e.preventDefault();
              onHubClick();
            }
          }}
        >
          {/* Crisp cream horizontal medallion banners inspired by SPIN / TO WIN */}
          <rect
            x={CX - 40}
            y={CY - 22}
            width="80"
            height="44"
            rx="12"
            fill="#FFFDF5"
            stroke="#141820"
            strokeWidth="3.5"
          />
          <text
            x={CX}
            y={CY - 4}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#141820"
            fontFamily="Alexandria, Cairo, sans-serif"
            fontWeight="800"
            fontSize="16.5"
          >
            {isSpinning ? 'تدور..' : 'أدِر'}
          </text>
          <text
            x={CX}
            y={CY + 12}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#D62828"
            fontFamily="Alexandria, Cairo, sans-serif"
            fontWeight="800"
            fontSize="10"
            letterSpacing="1.2"
          >
            {isSpinning ? 'WAIT' : 'SPIN'}
          </text>

          {/* Top tiny metallic mounting pin */}
          <circle
            cx={CX}
            cy={CY - 28}
            r="6.5"
            fill="url(#bolt-grad)"
            stroke="#141820"
            strokeWidth="2"
          />
        </g>

        {/* Fixed Top Red Triangular Flapper Pointer (pivots physically when pegs strike it!) */}
        <g
          filter="url(#pointer-shadow)"
          transform={`rotate(${flapperAngle.toFixed(2)} ${CX} 36)`}
          style={{ willChange: 'transform' }}
        >
          <path
            d={`M ${CX - 23} 22 L ${CX + 23} 22 L ${CX} 76 Z`}
            fill="url(#pointer-grad)"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          {/* Thin outer dark edge for crisp separation over any background */}
          <path
            d={`M ${CX - 23} 22 L ${CX + 23} 22 L ${CX} 76 Z`}
            fill="none"
            stroke="#141820"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Mounting rivet pin */}
          <circle
            cx={CX}
            cy="33"
            r="5.5"
            fill="url(#bolt-grad)"
            stroke="#141820"
            strokeWidth="1.8"
          />
        </g>
      </g>
    </svg>
  );
};
