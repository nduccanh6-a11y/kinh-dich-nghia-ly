import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Coins,
  FastForward,
  Hand,
  RotateCcw,
} from 'lucide-react';
import {
  castFullHexagramRandom,
  createCastLineFromCoins,
  createCastLineFromSum,
  getLineKindInfo,
  throwThreeCoins,
} from '../engine/casting';
import type { CastLine, CoinFace, LinePosition, LineSum } from '../engine/types';
import { HexagramSVG } from './HexagramSVG';

interface CastingStepProps {
  question: string;
  initialMode: 'coins' | 'manual';
  onBack: () => void;
  onComplete: (lines: CastLine[], mode: 'coins' | 'manual') => void;
}

function AncientCoin({
  face,
  isFlipping,
  onClick,
  size = 'lg',
}: {
  face: CoinFace;
  isFlipping?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'lg';
}) {
  const isYang = face === 3;
  const dim = size === 'lg' ? 'h-24 w-24 sm:h-28 sm:w-28' : 'h-12 w-12';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`group relative flex flex-col items-center justify-center rounded-full transition-transform ${
        onClick ? 'cursor-pointer hover:scale-105 active:scale-95' : 'cursor-default'
      } ${isFlipping ? 'animate-coin-toss' : ''}`}
      title={isYang ? 'Mặt Dương (Ngửa / Chữ) = 3 điểm' : 'Mặt Âm (Sấp / Hình) = 2 điểm'}
    >
      <svg viewBox="0 0 100 100" className={dim}>
        {/* Outer bronze rim */}
        <circle
          cx="50"
          cy="50"
          r="46"
          fill={isYang ? '#C88A2E' : '#8D7356'}
          stroke={isYang ? '#7C4D12' : '#574330'}
          strokeWidth="3.5"
        />
        <circle
          cx="50"
          cy="50"
          r="39"
          fill={isYang ? '#DFAA52' : '#A99173'}
          stroke={isYang ? '#8A5716' : '#65503B'}
          strokeWidth="1.2"
        />
        {/* Traditional square hole */}
        <rect
          x="38"
          y="38"
          width="24"
          height="24"
          fill="#F8F5F0"
          stroke={isYang ? '#7C4D12' : '#574330'}
          strokeWidth="2.5"
        />
        {/* Top & bottom inscriptions */}
        {isYang ? (
          <>
            <text
              x="50"
              y="26"
              textAnchor="middle"
              className="fill-[#4A2B09] font-serif text-[13px] font-bold"
            >
              乾
            </text>
            <text
              x="50"
              y="84"
              textAnchor="middle"
              className="fill-[#4A2B09] font-serif text-[12px] font-bold"
            >
              陽 · 3
            </text>
          </>
        ) : (
          <>
            <path
              d="M 35 22 Q 50 14 65 22"
              fill="none"
              stroke="#3F3123"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <text
              x="50"
              y="84"
              textAnchor="middle"
              className="fill-[#3F3123] font-serif text-[12px] font-bold"
            >
              陰 · 2
            </text>
          </>
        )}
      </svg>
      {size === 'lg' && (
        <span
          className={`mt-1.5 text-xs font-medium ${
            isYang ? 'text-[#92400E]' : 'text-[#57534E]'
          }`}
        >
          {isYang ? 'Dương · Ngửa (3đ)' : 'Âm · Sấp (2đ)'}
        </span>
      )}
    </button>
  );
}

const SUM_OPTIONS: {
  sum: LineSum;
  title: string;
  symbol: string;
  desc: string;
  isMoving: boolean;
}[] = [
  {
    sum: 6,
    title: '6 · Lão Âm',
    symbol: '×',
    desc: '3 Sấp (2+2+2) · Âm động',
    isMoving: true,
  },
  {
    sum: 7,
    title: '7 · Thiếu Dương',
    symbol: '—',
    desc: '2 Sấp 1 Ngửa (2+2+3)',
    isMoving: false,
  },
  {
    sum: 8,
    title: '8 · Thiếu Âm',
    symbol: '- -',
    desc: '1 Sấp 2 Ngửa (2+3+3)',
    isMoving: false,
  },
  {
    sum: 9,
    title: '9 · Lão Dương',
    symbol: '○',
    desc: '3 Ngửa (3+3+3) · Dương động',
    isMoving: true,
  },
];

export function CastingStep({
  question,
  initialMode,
  onBack,
  onComplete,
}: CastingStepProps) {
  const [mode, setMode] = useState<'coins' | 'manual'>(initialMode);
  const [lines, setLines] = useState<CastLine[]>([]);
  const [currentCoins, setCurrentCoins] = useState<[CoinFace, CoinFace, CoinFace]>([
    3, 2, 3,
  ]);
  const [isTossing, setIsTossing] = useState(false);

  // Manual mode state: 6 lines initialized to null
  const [manualLines, setManualLines] = useState<(CastLine | null)[]>([
    null,
    null,
    null,
    null,
    null,
    null,
  ]);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const activeLines: CastLine[] =
    mode === 'coins'
      ? lines
      : (manualLines.filter((l): l is CastLine => l !== null) as CastLine[]);

  const previewBinary = ([1, 2, 3, 4, 5, 6] as LinePosition[])
    .map((pos) => {
      const found = activeLines.find((l) => l.position === pos);
      if (!found) return '_';
      return found.isYang ? '1' : '0';
    })
    .join('');

  const nextPosition = (lines.length + 1) as LinePosition;
  const isCoinsComplete = lines.length === 6;
  const isManualComplete = manualLines.every((l) => l !== null);

  const handleTossOneLine = () => {
    if (isTossing || isCoinsComplete) return;
    setIsTossing(true);
    const coins = throwThreeCoins();
    setCurrentCoins(coins);

    window.setTimeout(() => {
      const newLine = createCastLineFromCoins(nextPosition, coins);
      setLines((prev) => [...prev, newLine]);
      setIsTossing(false);
    }, 620);
  };

  const handleQuickCastAll = () => {
    if (isTossing) return;
    setIsTossing(true);
    const allLines = castFullHexagramRandom();
    setCurrentCoins(allLines[5].coins);

    window.setTimeout(() => {
      setLines(allLines);
      setIsTossing(false);
    }, 620);
  };

  const handleReset = () => {
    setLines([]);
    setManualLines([null, null, null, null, null, null]);
  };

  const handleManualSelectSum = (pos: LinePosition, sum: LineSum) => {
    setManualLines((prev) => {
      const copy = [...prev];
      copy[pos - 1] = createCastLineFromSum(pos, sum);
      return copy;
    });
  };

  const handleToggleManualCoin = (pos: LinePosition, coinIdx: 0 | 1 | 2) => {
    setManualLines((prev) => {
      const copy = [...prev];
      const existing = copy[pos - 1];
      const coins: [CoinFace, CoinFace, CoinFace] = existing
        ? ([...existing.coins] as [CoinFace, CoinFace, CoinFace])
        : [2, 2, 3];
      coins[coinIdx] = coins[coinIdx] === 3 ? 2 : 3;
      copy[pos - 1] = createCastLineFromCoins(pos, coins);
      return copy;
    });
  };

  const handleSubmit = () => {
    if (mode === 'coins' && isCoinsComplete) {
      onComplete(lines, 'coins');
    } else if (mode === 'manual' && isManualComplete) {
      onComplete(manualLines as CastLine[], 'manual');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-fade-up">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57534E] hover:text-[#1C1917]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại câu hỏi</span>
        </button>

        {/* Mode Toggle */}
        <div className="inline-flex rounded-lg border border-[#E5DDD0] bg-[#FFFDF9] p-1">
          <button
            type="button"
            onClick={() => setMode('coins')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'coins'
                ? 'bg-[#1C1917] text-[#F8F5F0]'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Coins className="h-3.5 w-3.5" />
            <span>Gieo trực tiếp</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('manual')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'manual'
                ? 'bg-[#1C1917] text-[#F8F5F0]'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Hand className="h-3.5 w-3.5" />
            <span>Nhập kết quả tay</span>
          </button>
        </div>
      </div>

      {/* Question Banner */}
      {question.trim() && (
        <div className="rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] px-5 py-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
            Câu hỏi đang chiêm nghiệm
          </p>
          <p className="mt-1 font-classical text-base text-[#1C1917]">
            “{question.trim()}”
          </p>
        </div>
      )}

      {/* Main Casting Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Coin Toss or Manual Entry */}
        <div className="lg:col-span-7 rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 shadow-xs">
          {mode === 'coins' ? (
            <div className="flex flex-col items-center space-y-6">
              <div className="text-center space-y-1">
                <span className="inline-block rounded-full bg-[#F2ECE2] px-3 py-0.5 text-xs font-semibold text-[#78716C]">
                  {isCoinsComplete
                    ? 'Đã hoàn tất cả 6 hào'
                    : `Đang gieo Hào ${nextPosition} / 6 (từ dưới lên trên)`}
                </span>
                <h2 className="font-classical text-2xl font-bold text-[#1C1917]">
                  Gieo 3 Đồng Xu Cổ
                </h2>
                <p className="text-xs text-[#57534E]">
                  Mặt Dương (Ngửa/Chữ) = 3đ · Mặt Âm (Sấp/Hình) = 2đ
                </p>
              </div>

              {/* 3 Coins Display */}
              <div className="flex items-center justify-center gap-4 py-4 sm:gap-7">
                {currentCoins.map((face, idx) => (
                  <AncientCoin
                    key={`${lines.length}-${idx}-${isTossing}`}
                    face={face}
                    isFlipping={isTossing}
                  />
                ))}
              </div>

              {/* Last cast summary */}
              <div className="min-h-[44px] text-center">
                {lines.length > 0 ? (
                  (() => {
                    const last = lines[lines.length - 1];
                    const info = getLineKindInfo(last.kind);
                    return (
                      <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-lg border border-[#E5DDD0] bg-[#F8F5F0] px-4 py-2 text-xs">
                        <span className="font-semibold text-[#1C1917]">
                          Hào {last.position}:
                        </span>
                        <span className="text-[#57534E]">
                          {last.coins.join(' + ')} = <strong>{last.sum}</strong>
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 font-semibold ${
                            last.isMoving
                              ? 'bg-[#991B1B]/10 text-[#991B1B]'
                              : 'bg-[#E5DDD0]/70 text-[#1C1917]'
                          }`}
                        >
                          {info.name} ({info.symbol})
                        </span>
                      </div>
                    );
                  })()
                ) : (
                  <p className="text-xs italic text-[#78716C]">
                    Tĩnh tâm nghĩ về câu hỏi, sau đó nhấn nút bên dưới để bắt đầu gieo từ
                    Hào 1 (dưới cùng).
                  </p>
                )}
              </div>

              {/* Controls */}
              <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
                {!isCoinsComplete ? (
                  <>
                    <button
                      type="button"
                      onClick={handleTossOneLine}
                      disabled={isTossing}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#991B1B] px-6 py-3 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#7F1D1D] disabled:opacity-60"
                    >
                      <Coins className="h-4 w-4" />
                      <span>
                        {isTossing
                          ? 'Đang tung đồng xu...'
                          : `Gieo Hào ${nextPosition}`}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleQuickCastAll}
                      disabled={isTossing}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-5 py-3 text-sm font-medium text-[#1C1917] transition-colors hover:border-[#1C1917] hover:bg-white disabled:opacity-60"
                    >
                      <FastForward className="h-4 w-4" />
                      <span>Gieo nhanh cả 6 hào</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1C1917] px-7 py-3 text-sm font-semibold text-[#F8F5F0] shadow-xs transition-all hover:bg-[#292524]"
                    >
                      <span>Xem Luận Giải 3 Tầng</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D8CFC0] bg-[#FAF7F2] px-4 py-3 text-sm font-medium text-[#57534E] hover:text-[#1C1917]"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Gieo lại</span>
                    </button>
                  </>
                )}
              </div>

              {/* Mathematical convention reference */}
              <div className="w-full rounded-lg border border-[#ECE4D7] bg-[#FAF7F2] p-3.5 text-[11px] text-[#57534E]">
                <p className="mb-1.5 font-semibold text-[#1C1917]">
                  Quy ước toán học 3 đồng xu:
                </p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                  <span>• Tổng 6 (2+2+2): <strong className="text-[#991B1B]">Lão Âm ×</strong> (Động ➔ Dương)</span>
                  <span>• Tổng 7 (2+2+3): <strong>Thiếu Dương —</strong> (Tĩnh)</span>
                  <span>• Tổng 8 (2+3+3): <strong>Thiếu Âm - -</strong> (Tĩnh)</span>
                  <span>• Tổng 9 (3+3+3): <strong className="text-[#991B1B]">Lão Dương ○</strong> (Động ➔ Âm)</span>
                </div>
              </div>
            </div>
          ) : (
            /* Manual Input Mode */
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-classical text-xl font-bold text-[#1C1917]">
                    Nhập Kết Quả Gieo 3 Đồng Xu Thủ Công
                  </h2>
                  <p className="text-xs text-[#57534E]">
                    Chọn tổng điểm (6, 7, 8, 9) hoặc chạm trực tiếp vào từng đồng xu cho
                    mỗi hào từ Hào 1 (dưới cùng) lên Hào 6 (trên cùng).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="shrink-0 inline-flex items-center gap-1 rounded-md border border-[#E5DDD0] px-2.5 py-1.5 text-xs text-[#57534E] hover:text-[#1C1917]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Xóa chọn</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {([6, 5, 4, 3, 2, 1] as LinePosition[]).map((pos) => {
                  const selected = manualLines[pos - 1];
                  return (
                    <div
                      key={pos}
                      className={`rounded-lg border p-3 transition-colors ${
                        selected
                          ? 'border-[#D8CFC0] bg-[#FAF7F2]'
                          : 'border-dashed border-[#DFD6C7] bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#1C1917] text-xs font-bold text-[#F8F5F0]">
                            {pos}
                          </span>
                          <span className="text-xs font-semibold text-[#1C1917]">
                            Hào {pos}
                            {pos === 1
                              ? ' (Dưới cùng)'
                              : pos === 6
                                ? ' (Trên cùng)'
                                : ''}
                          </span>
                        </div>

                        {/* Interactive 3 mini-coins */}
                        <div className="flex items-center gap-1.5">
                          {(selected?.coins ?? [2, 2, 3]).map((face, cIdx) => (
                            <button
                              key={cIdx}
                              type="button"
                              onClick={() =>
                                handleToggleManualCoin(pos, cIdx as 0 | 1 | 2)
                              }
                              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                                selected
                                  ? face === 3
                                    ? 'border-[#B45309] bg-[#FEF3C7] text-[#92400E]'
                                    : 'border-[#A8A29E] bg-[#F5F5F4] text-[#44403C]'
                                  : 'border-[#E5DDD0] bg-white text-[#A8A29E] hover:border-[#B45309]'
                              }`}
                              title="Nhấn để đảo Ngửa(3) / Sấp(2)"
                            >
                              {face === 3 ? 'Ngửa 3' : 'Sấp 2'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                        {SUM_OPTIONS.map((opt) => {
                          const isChosen = selected?.sum === opt.sum;
                          return (
                            <button
                              key={opt.sum}
                              type="button"
                              onClick={() => handleManualSelectSum(pos, opt.sum)}
                              className={`rounded-md border px-2 py-1.5 text-left text-xs transition-all ${
                                isChosen
                                  ? opt.isMoving
                                    ? 'border-[#991B1B] bg-[#991B1B] text-white font-semibold'
                                    : 'border-[#1C1917] bg-[#1C1917] text-[#F8F5F0] font-semibold'
                                  : 'border-[#E5DDD0] bg-white text-[#44403C] hover:border-[#B45309]'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span>{opt.title}</span>
                                <span className="font-mono">{opt.symbol}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!isManualComplete}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1C1917] px-6 py-3 text-sm font-semibold text-[#F8F5F0] transition-all hover:bg-[#292524] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>
                    {isManualComplete
                      ? 'Phân Tích & Luận Giải 3 Tầng'
                      : `Vui lòng chọn đủ 6 hào (đã chọn ${activeLines.length}/6)`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Live Hexagram Preview */}
        <div className="lg:col-span-5 rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#ECE4D7] pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                  Tượng quẻ đang lập
                </p>
                <h3 className="font-classical text-lg font-bold text-[#1C1917]">
                  Tiến trình 6 hào ({activeLines.length}/6)
                </h3>
              </div>
              <span className="rounded-full border border-[#E5DDD0] bg-[#F8F5F0] px-2.5 py-1 text-xs font-semibold text-[#1C1917]">
                {activeLines.filter((l) => l.isMoving).length} hào động
              </span>
            </div>

            <div className="flex justify-center py-2">
              <HexagramSVG
                binary={previewBinary}
                castLines={activeLines}
                interactiveResonance={activeLines.length === 6}
              />
            </div>

            {/* Cast Log Table */}
            <div className="space-y-1.5">
              {([6, 5, 4, 3, 2, 1] as LinePosition[]).map((pos) => {
                const line = activeLines.find((l) => l.position === pos);
                if (!line) {
                  return (
                    <div
                      key={pos}
                      className="flex items-center justify-between rounded-md border border-dashed border-[#E5DDD0] px-3 py-1.5 text-xs text-[#A8A29E]"
                    >
                      <span>Hào {pos}</span>
                      <span>Chưa gieo</span>
                    </div>
                  );
                }
                const info = getLineKindInfo(line.kind);
                return (
                  <div
                    key={pos}
                    className={`flex items-center justify-between rounded-md border px-3 py-1.5 text-xs ${
                      line.isMoving
                        ? 'border-[#991B1B]/30 bg-[#991B1B]/5 text-[#991B1B]'
                        : 'border-[#E5DDD0] bg-[#FAF7F2] text-[#1C1917]'
                    }`}
                  >
                    <span className="font-medium">
                      Hào {pos} · Tổng {line.sum}
                    </span>
                    <span className="font-semibold">
                      {info.name} ({info.symbol})
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-[#78716C]">
            Lập quẻ theo thứ tự cổ pháp: Hào 1 ở dưới cùng (Nội quái: 1–3) tiến dần lên
            Hào 6 trên cùng (Ngoại quái: 4–6).
          </p>
        </div>
      </div>
    </div>
  );
}
