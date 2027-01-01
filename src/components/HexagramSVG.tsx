import { useState } from 'react';
import { getPartnerPosition } from '../engine/trinhDi';
import type { CastLine, LinePosition } from '../engine/types';

interface HexagramSVGProps {
  /** 6-char binary from bottom (line 1) to top (line 6), '1' = Yang, '0' = Yin. Supports partial/null for casting preview. */
  binary: string;
  /** Optional CastLine array to draw ○ (Lão Dương) and × (Lão Âm) markers */
  castLines?: CastLine[];
  /** Vương Bật primary ruling line (1..6) */
  rulingLine?: LinePosition;
  /** Vương Bật secondary ruling line (optional) */
  secondaryRulingLine?: LinePosition;
  /** Chu Hy highlighted focal lines */
  focalLines?: LinePosition[];
  /** Currently inspected line in Layer 3 */
  selectedLine?: LinePosition | null;
  /** Callback when user clicks a line */
  onSelectLine?: (position: LinePosition) => void;
  /** Compact size for history cards or library */
  compact?: boolean;
  /** Enable hover resonance arc between (1-4), (2-5), (3-6) */
  interactiveResonance?: boolean;
}

export function HexagramSVG({
  binary,
  castLines,
  rulingLine,
  secondaryRulingLine,
  focalLines = [],
  selectedLine = null,
  onSelectLine,
  compact = false,
  interactiveResonance = true,
}: HexagramSVGProps) {
  const [hoveredLine, setHoveredLine] = useState<LinePosition | null>(null);

  if (compact) {
    const barWidth = 54;
    const barHeight = 5.5;
    const gap = 8;
    const rowStep = 10.5;
    const svgWidth = 64;
    const svgHeight = 68;

    return (
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="h-16 w-14 shrink-0"
        role="img"
        aria-label="Biểu đồ quẻ Kinh Dịch"
      >
        {[6, 5, 4, 3, 2, 1].map((pos, rowIdx) => {
          const bit = binary[pos - 1];
          const y = 4 + rowIdx * rowStep;
          const x = 5;
          const isYang = bit === '1';
          const isRuling = rulingLine === pos;
          const castLine = castLines?.find((l) => l.position === pos);
          const color = castLine?.isMoving
            ? '#991B1B'
            : isRuling
              ? '#B45309'
              : '#1C1917';

          if (!bit) {
            return (
              <rect
                key={pos}
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={1.5}
                fill="#E5DDD0"
              />
            );
          }

          return isYang ? (
            <rect
              key={pos}
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              rx={1.5}
              fill={color}
            />
          ) : (
            <g key={pos}>
              <rect
                x={x}
                y={y}
                width={(barWidth - gap) / 2}
                height={barHeight}
                rx={1.5}
                fill={color}
              />
              <rect
                x={x + (barWidth + gap) / 2}
                y={y}
                width={(barWidth - gap) / 2}
                height={barHeight}
                rx={1.5}
                fill={color}
              />
            </g>
          );
        })}
      </svg>
    );
  }

  // Full scholarly SVG with resonance arc on the left, hexagram bars in center, ○/× & Chủ badge on the right
  const svgWidth = 286;
  const svgHeight = 196;
  const barX = 68;
  const barWidth = 132;
  const barHeight = 13;
  const brokenGap = 20;
  const rowStep = 28;
  const topOffset = 18;

  const getYCenter = (pos: LinePosition) => {
    const rowIdx = 6 - pos;
    return topOffset + rowIdx * rowStep + barHeight / 2;
  };

  const activeHover = interactiveResonance ? hoveredLine : null;
  const partnerOfHover = activeHover ? getPartnerPosition(activeHover) : null;
  const canShowResonance =
    activeHover !== null &&
    partnerOfHover !== null &&
    binary.length === 6 &&
    (binary[activeHover - 1] === '0' || binary[activeHover - 1] === '1') &&
    (binary[partnerOfHover - 1] === '0' || binary[partnerOfHover - 1] === '1');

  const hasResonance =
    canShowResonance &&
    binary[activeHover - 1] !== binary[partnerOfHover - 1];

  const arcY1 = activeHover ? getYCenter(activeHover) : 0;
  const arcY2 = partnerOfHover ? getYCenter(partnerOfHover) : 0;
  const arcControlX = 12;

  return (
    <div className="inline-flex flex-col items-center">
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="w-full max-w-[290px] select-none overflow-visible"
        role="img"
        aria-label="Biểu đồ quẻ Kinh Dịch tương tác"
      >
        {/* Subtle inner/outer trigram divider */}
        <line
          x1={barX - 8}
          y1={topOffset + 2 * rowStep + barHeight + 7.5}
          x2={barX + barWidth + 8}
          y2={topOffset + 2 * rowStep + barHeight + 7.5}
          stroke="#DDD3C4"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Resonance arc (Tương ứng) shown on hover */}
        {canShowResonance && (
          <g>
            <path
              d={`M ${barX - 18} ${arcY1} C ${arcControlX} ${arcY1}, ${arcControlX} ${arcY2}, ${barX - 18} ${arcY2}`}
              fill="none"
              stroke={hasResonance ? '#1E4D40' : '#9CA3AF'}
              strokeWidth={hasResonance ? 1.75 : 1.35}
              strokeDasharray={hasResonance ? undefined : '4 3'}
            />
            <circle
              cx={barX - 18}
              cy={arcY1}
              r={3}
              fill={hasResonance ? '#1E4D40' : '#9CA3AF'}
            />
            <circle
              cx={barX - 18}
              cy={arcY2}
              r={3}
              fill={hasResonance ? '#1E4D40' : '#9CA3AF'}
            />
          </g>
        )}

        {([6, 5, 4, 3, 2, 1] as LinePosition[]).map((pos, rowIdx) => {
          const bit = binary[pos - 1];
          const y = topOffset + rowIdx * rowStep;
          const yCenter = y + barHeight / 2;
          const isSet = bit === '0' || bit === '1';
          const isYang = bit === '1';
          const castLine = castLines?.find((l) => l.position === pos);
          const isMoving = Boolean(castLine?.isMoving);
          const isRuling = rulingLine === pos;
          const isSecondaryRuling = secondaryRulingLine === pos;
          const isFocal = focalLines.includes(pos);
          const isSelected = selectedLine === pos;
          const isHovered = activeHover === pos || partnerOfHover === pos;

          let fill = '#1C1917';
          if (!isSet) fill = '#E6DED2';
          else if (isMoving || isFocal) fill = '#991B1B';
          else if (isRuling) fill = '#B45309';

          return (
            <g
              key={pos}
              className={
                onSelectLine || interactiveResonance ? 'cursor-pointer' : undefined
              }
              onMouseEnter={() => interactiveResonance && setHoveredLine(pos)}
              onMouseLeave={() => interactiveResonance && setHoveredLine(null)}
              onClick={() => onSelectLine?.(pos)}
            >
              {/* Hover/Selected row highlight backdrop */}
              {(isSelected || isHovered) && isSet && (
                <rect
                  x={barX - 16}
                  y={y - 5}
                  width={barWidth + 92}
                  height={barHeight + 10}
                  rx={5}
                  fill={isSelected ? 'rgba(30, 77, 64, 0.09)' : 'rgba(180, 83, 9, 0.06)'}
                  stroke={isSelected ? 'rgba(30, 77, 64, 0.35)' : 'none'}
                  strokeWidth={1}
                />
              )}

              {/* Line position number on left */}
              <text
                x={barX - 24}
                y={yCenter + 4}
                textAnchor="end"
                className="fill-[#78716C] text-[11px] font-medium"
              >
                {pos}
              </text>

              {/* Hexagram line (solid Yang or broken Yin) */}
              {!isSet ? (
                <rect
                  x={barX}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={2}
                  fill={fill}
                />
              ) : isYang ? (
                <rect
                  x={barX}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={2}
                  fill={fill}
                />
              ) : (
                <>
                  <rect
                    x={barX}
                    y={y}
                    width={(barWidth - brokenGap) / 2}
                    height={barHeight}
                    rx={2}
                    fill={fill}
                  />
                  <rect
                    x={barX + (barWidth + brokenGap) / 2}
                    y={y}
                    width={(barWidth - brokenGap) / 2}
                    height={barHeight}
                    rx={2}
                    fill={fill}
                  />
                </>
              )}

              {/* Moving line symbol: ○ (Lão Dương) or × (Lão Âm) */}
              {castLine?.kind === 'lao_duong' && (
                <circle
                  cx={barX + barWidth + 16}
                  cy={yCenter}
                  r={5.5}
                  fill="none"
                  stroke="#991B1B"
                  strokeWidth={2}
                />
              )}
              {castLine?.kind === 'lao_am' && (
                <g stroke="#991B1B" strokeWidth={2} strokeLinecap="round">
                  <line
                    x1={barX + barWidth + 11.5}
                    y1={yCenter - 4.5}
                    x2={barX + barWidth + 20.5}
                    y2={yCenter + 4.5}
                  />
                  <line
                    x1={barX + barWidth + 20.5}
                    y1={yCenter - 4.5}
                    x2={barX + barWidth + 11.5}
                    y2={yCenter + 4.5}
                  />
                </g>
              )}

              {/* Vương Bật Chủ hào badge */}
              {(isRuling || isSecondaryRuling) && (
                <g transform={`translate(${barX + barWidth + 29}, ${yCenter - 9})`}>
                  <rect
                    x={0}
                    y={0}
                    width={isRuling ? 42 : 44}
                    height={18}
                    rx={4}
                    fill={isRuling ? '#FEF3C7' : '#F5F0E6'}
                    stroke="#B45309"
                    strokeWidth={isRuling ? 1.1 : 0.8}
                    strokeDasharray={isRuling ? undefined : '2 2'}
                  />
                  <text
                    x={isRuling ? 21 : 22}
                    y={12.5}
                    textAnchor="middle"
                    className="fill-[#92400E] text-[9.5px] font-semibold"
                  >
                    {isRuling ? 'Chủ hào' : 'Chủ phụ'}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Hover resonance caption */}
      {interactiveResonance && binary.length === 6 && (
        <div className="mt-1 min-h-[20px] text-center text-[11px]">
          {canShowResonance ? (
            <span
              className={
                hasResonance
                  ? 'font-medium text-[#1E4D40]'
                  : 'font-medium text-[#78716C]'
              }
            >
              Hào {activeHover} ↔ Hào {partnerOfHover}:{' '}
              {hasResonance
                ? 'Có ứng (Âm Dương giao cảm)'
                : 'Vô ứng (Cùng cực tự lực)'}
            </span>
          ) : (
            <span className="text-[#A8A29E]">
              Di chuột lên từng hào để xem đường nối Tương ứng
            </span>
          )}
        </div>
      )}
    </div>
  );
}
