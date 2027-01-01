import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  Check,
  Compass,
  Copy,
  Download,
  Eye,
  EyeOff,
  HelpCircle,
  Info,
  Layers,
  RotateCcw,
  Save,
  Scale,
} from 'lucide-react';
import { TRIGRAMS } from '../data';
import { analyzeTrinhDi } from '../engine/trinhDi';
import { exportReadingToMarkdown } from '../engine/markdownExport';
import type { FullReading, LinePosition } from '../engine/types';
import { HexagramSVG } from './HexagramSVG';

interface ReadingViewProps {
  question: string;
  createdAt?: string;
  reading: FullReading;
  note: string;
  onChangeNote: (note: string) => void;
  onNewCasting: () => void;
}

export function ReadingView({
  question,
  createdAt,
  reading,
  note,
  onChangeNote,
  onNewCasting,
}: ReadingViewProps) {
  const {
    lines,
    primaryHexagram,
    changedHexagram,
    mutualHexagram,
    chuHy,
    vuongBat,
    trinhDi: defaultTrinhDi,
  } = reading;

  const [showMutual, setShowMutual] = useState(false);
  const [copied, setCopied] = useState(false);
  const [noteSavedIndicator, setNoteSavedIndicator] = useState(false);

  // Cho phép người học bấm lên hào bất kỳ để soi chiếu bổ sung ở Tầng 3
  const [customInspection, setCustomInspection] = useState<{
    source: 'ban_quai' | 'chi_quai';
    position: LinePosition;
  } | null>(null);

  const activeTrinhDi = useMemo(() => {
    if (!customInspection) return defaultTrinhDi;
    const hex =
      customInspection.source === 'chi_quai' && changedHexagram
        ? changedHexagram
        : primaryHexagram;
    return analyzeTrinhDi(
      hex,
      customInspection.source,
      customInspection.position,
      false
    );
  }, [customInspection, defaultTrinhDi, changedHexagram, primaryHexagram]);

  const primaryFocalLines = chuHy.focusItems
    .filter((f) => f.hexagramSource === 'ban_quai' && f.linePosition)
    .map((f) => f.linePosition as LinePosition);

  const changedFocalLines = chuHy.focusItems
    .filter((f) => f.hexagramSource === 'chi_quai' && f.linePosition)
    .map((f) => f.linePosition as LinePosition);

  const handleCopyMarkdown = async () => {
    const md = exportReadingToMarkdown({
      question,
      createdAt,
      reading,
      note,
    });
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback download if clipboard blocked
      handleDownloadMarkdown();
    }
  };

  const handleDownloadMarkdown = () => {
    const md = exportReadingToMarkdown({
      question,
      createdAt,
      reading,
      note,
    });
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateSlug = (createdAt ? new Date(createdAt) : new Date())
      .toISOString()
      .slice(0, 10);
    a.href = url;
    a.download = `kinh-dich-que-${primaryHexagram.number}-${dateSlug}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleNoteChange = (val: string) => {
    onChangeNote(val);
    setNoteSavedIndicator(true);
    window.setTimeout(() => setNoteSavedIndicator(false), 1400);
  };

  const upperPrimary = TRIGRAMS[primaryHexagram.upperTrigram];
  const lowerPrimary = TRIGRAMS[primaryHexagram.lowerTrigram];
  const upperChanged = changedHexagram
    ? TRIGRAMS[changedHexagram.upperTrigram]
    : null;
  const lowerChanged = changedHexagram
    ? TRIGRAMS[changedHexagram.lowerTrigram]
    : null;
  const upperMutual = TRIGRAMS[mutualHexagram.upperTrigram];
  const lowerMutual = TRIGRAMS[mutualHexagram.lowerTrigram];

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-fade-up">
      {/* Header & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
            Luận giải phân tầng Nghĩa lý học
          </p>
          <h1 className="font-classical text-2xl font-bold text-[#1C1917] sm:text-3xl">
            {primaryHexagram.name}
            {changedHexagram ? ` ➔ ${changedHexagram.name}` : ' (Quẻ tĩnh)'}
          </h1>
          {createdAt && (
            <p className="mt-0.5 text-xs text-[#78716C]">
              Lập quẻ lúc {new Date(createdAt).toLocaleString('vi-VN')}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CFC0] bg-[#FFFDF9] px-3.5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#1C1917]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#1E4D40]" />
                <span className="text-[#1E4D40]">Đã chép Markdown</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Chép Markdown</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CFC0] bg-[#FFFDF9] px-3.5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#1C1917]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Tải .md</span>
          </button>

          <button
            type="button"
            onClick={onNewCasting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C1917] px-3.5 py-2 text-xs font-medium text-[#F8F5F0] transition-colors hover:bg-[#292524]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Lập quẻ mới</span>
          </button>
        </div>
      </div>

      {/* Question Card */}
      {question.trim() && (
        <div className="rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] px-5 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
            Câu hỏi tự vấn
          </p>
          <p className="mt-1 font-classical text-base text-[#1C1917]">
            “{question.trim()}”
          </p>
        </div>
      )}

      {/* Visual Hexagrams Overview */}
      <section className="rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-xs sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE4D7] pb-3">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#57534E]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#991B1B]" />
              Hào động / Trọng tâm Chu Hy
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B45309]" />
              Chủ hào Vương Bật
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#1E4D40]" />
              Hào đang soi chiếu Trình Di
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowMutual((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E5DDD0] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#57534E] hover:border-[#B45309] hover:text-[#1C1917]"
          >
            {showMutual ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            <span>{showMutual ? 'Ẩn Hỗ quái' : 'Xem Hỗ quái (phụ)'}</span>
          </button>
        </div>

        <div
          className={`grid gap-6 items-start ${
            changedHexagram
              ? showMutual
                ? 'md:grid-cols-3'
                : 'md:grid-cols-2'
              : showMutual
                ? 'md:grid-cols-2'
                : 'md:grid-cols-1 max-w-md mx-auto'
          }`}
        >
          {/* Bản quái */}
          <div className="flex flex-col items-center rounded-xl border border-[#ECE4D7] bg-[#FAF7F2]/70 p-4 text-center">
            <span className="rounded-full bg-[#1C1917] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F8F5F0]">
              Bản quái · Quẻ #{primaryHexagram.number}
            </span>
            <h2 className="mt-2 font-classical text-xl font-bold text-[#1C1917]">
              {primaryHexagram.name}{' '}
              <span className="text-[#991B1B]">{primaryHexagram.hanzi}</span>
            </h2>
            <p className="text-xs text-[#57534E]">
              Thượng {upperPrimary.name} ({upperPrimary.nature}) · Hạ{' '}
              {lowerPrimary.name} ({lowerPrimary.nature})
            </p>
            <div className="mt-3 w-full flex justify-center">
              <HexagramSVG
                binary={primaryHexagram.binary}
                castLines={lines}
                rulingLine={primaryHexagram.vuongBat.primaryRulingLine}
                secondaryRulingLine={primaryHexagram.vuongBat.secondaryRulingLine}
                focalLines={primaryFocalLines}
                selectedLine={
                  activeTrinhDi.analyzedHexagramSource === 'ban_quai'
                    ? activeTrinhDi.linePosition
                    : null
                }
                onSelectLine={(pos) =>
                  setCustomInspection({ source: 'ban_quai', position: pos })
                }
              />
            </div>
            <p className="mt-1 text-[11px] text-[#78716C]">
              Nhấn vào hào bất kỳ để soi chiếu ở Tầng 3
            </p>
          </div>

          {/* Chi quái */}
          {changedHexagram && upperChanged && lowerChanged && (
            <div className="flex flex-col items-center rounded-xl border border-[#ECE4D7] bg-[#FAF7F2]/70 p-4 text-center">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#991B1B] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                <ArrowRight className="h-3 w-3" />
                Chi quái (Biến) · Quẻ #{changedHexagram.number}
              </span>
              <h2 className="mt-2 font-classical text-xl font-bold text-[#1C1917]">
                {changedHexagram.name}{' '}
                <span className="text-[#991B1B]">{changedHexagram.hanzi}</span>
              </h2>
              <p className="text-xs text-[#57534E]">
                Thượng {upperChanged.name} ({upperChanged.nature}) · Hạ{' '}
                {lowerChanged.name} ({lowerChanged.nature})
              </p>
              <div className="mt-3 w-full flex justify-center">
                <HexagramSVG
                  binary={changedHexagram.binary}
                  rulingLine={changedHexagram.vuongBat.primaryRulingLine}
                  secondaryRulingLine={changedHexagram.vuongBat.secondaryRulingLine}
                  focalLines={changedFocalLines}
                  selectedLine={
                    activeTrinhDi.analyzedHexagramSource === 'chi_quai'
                      ? activeTrinhDi.linePosition
                      : null
                  }
                  onSelectLine={(pos) =>
                    setCustomInspection({ source: 'chi_quai', position: pos })
                  }
                />
              </div>
              <p className="mt-1 text-[11px] text-[#78716C]">
                Nhấn vào hào bất kỳ để soi chiếu ở Tầng 3
              </p>
            </div>
          )}

          {/* Hỗ quái (Optional) */}
          {showMutual && (
            <div className="flex flex-col items-center rounded-xl border border-dashed border-[#D8CFC0] bg-[#F8F5F0] p-4 text-center">
              <span className="rounded-full bg-[#E5DDD0] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#44403C]">
                Hỗ quái (Phụ) · Quẻ #{mutualHexagram.number}
              </span>
              <h2 className="mt-2 font-classical text-xl font-bold text-[#1C1917]">
                {mutualHexagram.name}{' '}
                <span className="text-[#57534E]">{mutualHexagram.hanzi}</span>
              </h2>
              <p className="text-xs text-[#57534E]">
                Nội hỗ (2-3-4): {lowerMutual.name} · Ngoại hỗ (3-4-5):{' '}
                {upperMutual.name}
              </p>
              <div className="mt-3 w-full flex justify-center">
                <HexagramSVG
                  binary={mutualHexagram.binary}
                  rulingLine={mutualHexagram.vuongBat.primaryRulingLine}
                />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#57534E]">
                <strong>Ý nghĩa nội ẩn:</strong> {mutualHexagram.vuongBat.theme}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* SEQUENTIAL 3-LAYER SCHOLARLY ANALYSIS                             */}
      {/* ================================================================= */}
      <div className="relative space-y-6">
        {/* Vertical scholarly progression connector on larger screens */}
        <div
          className="pointer-events-none absolute left-7 top-12 bottom-12 hidden w-px bg-gradient-to-b from-[#991B1B]/40 via-[#B45309]/40 to-[#1E4D40]/40 md:block"
          aria-hidden="true"
        />

        {/* =============================================================== */}
        {/* TẦNG 1: CHU HY — "CHỈ ĐIỂM"                                     */}
        {/* =============================================================== */}
        <section className="relative rounded-xl border border-[#E5DDD0] border-l-4 border-l-[#991B1B] bg-[#FFFDF9] p-6 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#991B1B] text-white font-classical text-lg font-bold shadow-xs">
                1
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
                  Tầng 1 · Chu Hy — “Chỉ Điểm” (7 Quy tắc Khảo biến chiêm)
                </p>
                <h2 className="font-classical text-xl font-bold text-[#1C1917] sm:text-2xl">
                  {chuHy.ruleTitle}
                </h2>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#991B1B]/10 px-3 py-1 text-xs font-semibold text-[#991B1B]">
              <Compass className="h-3.5 w-3.5" />
              {chuHy.movingCount} hào động
              {chuHy.movingPositions.length > 0
                ? ` (Hào ${chuHy.movingPositions.join(', ')})`
                : ''}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
            {chuHy.ruleDescription}
          </p>

          <div className="mt-5 space-y-4">
            {chuHy.focusItems.map((item, idx) => (
              <div
                key={`${item.hexagramSource}-${item.targetType}-${item.linePosition ?? idx}`}
                className={`rounded-xl border p-5 ${
                  item.role === 'chinh'
                    ? 'border-[#991B1B]/30 bg-[#FDF8F6]'
                    : 'border-[#E5DDD0] bg-[#FAF7F2]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-classical text-base font-bold text-[#1C1917]">
                    {item.label}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                      item.role === 'chinh'
                        ? 'bg-[#991B1B] text-white'
                        : 'bg-[#E5DDD0] text-[#44403C]'
                    }`}
                  >
                    {item.role === 'chinh' ? 'Trọng tâm (Chính)' : 'Tham khảo (Phụ)'}
                  </span>
                </div>

                <blockquote className="mt-3 border-l-2 border-[#991B1B]/60 pl-4 font-classical text-base italic text-[#1C1917]">
                  “{item.original}”
                </blockquote>

                <div className="mt-3 space-y-1.5 text-sm leading-relaxed">
                  <p className="text-[#292524]">
                    <strong className="text-[#57534E]">Dịch nghĩa:</strong>{' '}
                    {item.translation}
                  </p>
                  <p className="text-[#44403C]">
                    <strong className="text-[#991B1B]">Nghĩa lý:</strong>{' '}
                    {item.meaning}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* =============================================================== */}
        {/* TẦNG 2: VƯƠNG BẬT — "ĐỊNH KHUNG"                                */}
        {/* =============================================================== */}
        <section className="relative rounded-xl border border-[#E5DDD0] border-l-4 border-l-[#B45309] bg-[#FFFDF9] p-6 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#B45309] text-white font-classical text-lg font-bold shadow-xs">
                2
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                  Tầng 2 · Vương Bật — “Định Khung” (Chu Dịch lược lệ)
                </p>
                <h2 className="font-classical text-xl font-bold text-[#1C1917] sm:text-2xl">
                  Chủ Hào &amp; Tinh Thần Cốt Lõi Của Thời Thế
                </h2>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#92400E]">
              <BookMarked className="h-3.5 w-3.5" />
              Chủ hào: Hào {vuongBat.primaryRulingLine} (
              {vuongBat.rulingLineData.label})
            </span>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {/* Đại Tượng & Chủ đề lớn */}
            <div className="rounded-xl border border-[#ECE4D7] bg-[#FAF7F2] p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
                Đại Tượng truyện &amp; Chủ đề lớn
              </p>
              <p className="font-classical text-sm font-semibold text-[#1C1917]">
                “{vuongBat.daiTuong.original}”
              </p>
              <p className="text-sm leading-relaxed text-[#44403C]">
                {vuongBat.daiTuong.meaning}
              </p>
              <p className="pt-1 text-xs text-[#92400E]">
                <strong>Trục thời thế:</strong> {vuongBat.theme}
              </p>
            </div>

            {/* Chủ hào Vương Bật */}
            <div className="rounded-xl border border-[#B45309]/25 bg-[#FEFBF3] p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                Chủ hào Bản quái — Hào {vuongBat.primaryRulingLine} (
                {vuongBat.rulingLineData.label})
              </p>
              <p className="font-classical text-sm italic text-[#1C1917]">
                “{vuongBat.rulingLineData.original}”
              </p>
              <p className="text-xs leading-relaxed text-[#44403C]">
                <strong>Dịch nghĩa:</strong> {vuongBat.rulingLineData.translation}
              </p>
              <p className="text-xs leading-relaxed text-[#57534E]">
                <strong>Cơ sở định Chủ hào:</strong> {vuongBat.rationale}
              </p>
            </div>
          </div>

          {/* Smart Comparison Box */}
          <div className="mt-5 rounded-xl border border-[#B45309]/35 bg-[#FFFBEB] p-5 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#92400E]">
                  Đối chiếu Tầng 1 (Chu Hy) &amp; Tầng 2 (Vương Bật)
                </p>
                <p className="font-classical text-base font-semibold text-[#1C1917]">
                  {vuongBat.comparison.headline}
                </p>
                <p className="text-sm leading-relaxed text-[#44403C]">
                  {vuongBat.comparison.guidance}
                </p>
              </div>
            </div>

            {vuongBat.comparison.highlightBoxText && (
              <div className="mt-2 rounded-lg border border-[#B45309]/40 bg-white/85 px-4 py-3 text-sm font-medium text-[#78350F]">
                “{vuongBat.comparison.highlightBoxText}”
              </div>
            )}
          </div>
        </section>

        {/* =============================================================== */}
        {/* TẦNG 3: TRÌNH DI — "GIẢNG NGHĨA & SOI CHIẾU QUAN HỆ"            */}
        {/* =============================================================== */}
        <section className="relative rounded-xl border border-[#E5DDD0] border-l-4 border-l-[#1E4D40] bg-[#FFFDF9] p-6 shadow-xs sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1E4D40] text-white font-classical text-lg font-bold shadow-xs">
                3
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#1E4D40]">
                  Tầng 3 · Trình Di — “Giảng Nghĩa &amp; Soi Chiếu Quan Hệ” (Y Xuyên
                  Dịch truyện)
                </p>
                <h2 className="font-classical text-xl font-bold text-[#1C1917] sm:text-2xl">
                  Ma Trận Vị Thế: Hào {activeTrinhDi.linePosition} (
                  {activeTrinhDi.lineLabel}) · {activeTrinhDi.analyzedHexagramName}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1E4D40]/10 px-3 py-1 text-xs font-semibold text-[#1E4D40]">
                <Scale className="h-3.5 w-3.5" />
                {activeTrinhDi.isYang ? 'Hào Dương (Cương)' : 'Hào Âm (Nhu)'} ·{' '}
                {activeTrinhDi.analyzedHexagramSource === 'ban_quai'
                  ? 'Bản quái'
                  : 'Chi quái'}
              </span>
              {customInspection && (
                <button
                  type="button"
                  onClick={() => setCustomInspection(null)}
                  className="rounded-md border border-[#1E4D40]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#1E4D40] hover:bg-[#1E4D40]/5"
                >
                  Về hào trọng tâm
                </button>
              )}
            </div>
          </div>

          {activeTrinhDi.fallbackToRulingLine && !customInspection && (
            <div className="mt-3 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] px-4 py-2.5 text-xs text-[#57534E]">
              Vì Tầng 1 chỉ điểm vào Thoán từ/Dụng từ của toàn quẻ, Tầng 3 tự động soi
              chiếu vị thế của <strong>Chủ hào (Hào {activeTrinhDi.linePosition})</strong>{' '}
              làm điểm tựa hành xử. Bạn cũng có thể bấm chọn bất kỳ hào nào trên biểu đồ
              SVG phía trên để khảo sát thêm.
            </div>
          )}

          {/* 4-Pillar Positional Matrix */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {/* 1. Đương vị */}
            <div className="rounded-xl border border-[#ECE4D7] bg-[#FAF7F2] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                  1. Đương vị (Chính vị)
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    activeTrinhDi.duongVi.isProper
                      ? 'bg-[#1E4D40]/12 text-[#1E4D40]'
                      : 'bg-[#B45309]/12 text-[#92400E]'
                  }`}
                >
                  {activeTrinhDi.duongVi.label}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#44403C]">
                {activeTrinhDi.duongVi.explanation}
              </p>
            </div>

            {/* 2. Đắc trung */}
            <div className="rounded-xl border border-[#ECE4D7] bg-[#FAF7F2] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                  2. Đắc trung
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    activeTrinhDi.dacTrung.isCentral
                      ? 'bg-[#1E4D40]/12 text-[#1E4D40]'
                      : 'bg-[#E5DDD0] text-[#57534E]'
                  }`}
                >
                  {activeTrinhDi.dacTrung.label}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#44403C]">
                {activeTrinhDi.dacTrung.explanation}
              </p>
            </div>

            {/* 3. Tương ứng */}
            <div className="rounded-xl border border-[#ECE4D7] bg-[#FAF7F2] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                  3. Tương ứng (Hào {activeTrinhDi.linePosition} ↔ Hào{' '}
                  {activeTrinhDi.tuongUng.partnerPosition})
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    activeTrinhDi.tuongUng.hasResonance
                      ? 'bg-[#1E4D40]/12 text-[#1E4D40]'
                      : 'bg-[#E5DDD0] text-[#57534E]'
                  }`}
                >
                  {activeTrinhDi.tuongUng.label}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#44403C]">
                {activeTrinhDi.tuongUng.explanation}
              </p>
            </div>

            {/* 4. Thừa / Thừa / Tỷ */}
            <div className="rounded-xl border border-[#ECE4D7] bg-[#FAF7F2] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                  4. Thừa (乘) · Thừa (承) · Tỷ (比)
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E5DDD0]/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#44403C]">
                  <Layers className="h-3 w-3" />
                  Quan hệ liền kề
                </span>
              </div>
              <div className="space-y-2 text-xs leading-relaxed text-[#44403C]">
                {activeTrinhDi.lienKe.above && (
                  <p>
                    <strong className="text-[#1C1917]">
                      Với Hào trên (Hào {activeTrinhDi.lienKe.above.neighborPosition}):
                    </strong>{' '}
                    <span
                      className={
                        activeTrinhDi.lienKe.above.isFavorable === 'thuan'
                          ? 'font-semibold text-[#1E4D40]'
                          : activeTrinhDi.lienKe.above.isFavorable === 'can_trong'
                            ? 'font-semibold text-[#991B1B]'
                            : 'font-semibold text-[#78716C]'
                      }
                    >
                      {activeTrinhDi.lienKe.above.relationType}
                    </span>{' '}
                    — {activeTrinhDi.lienKe.above.explanation}
                  </p>
                )}
                {activeTrinhDi.lienKe.below && (
                  <p>
                    <strong className="text-[#1C1917]">
                      Với Hào dưới (Hào {activeTrinhDi.lienKe.below.neighborPosition}):
                    </strong>{' '}
                    <span
                      className={
                        activeTrinhDi.lienKe.below.isFavorable === 'thuan'
                          ? 'font-semibold text-[#1E4D40]'
                          : activeTrinhDi.lienKe.below.isFavorable === 'can_trong'
                            ? 'font-semibold text-[#991B1B]'
                            : 'font-semibold text-[#78716C]'
                      }
                    >
                      {activeTrinhDi.lienKe.below.relationType}
                    </span>{' '}
                    — {activeTrinhDi.lienKe.below.explanation}
                  </p>
                )}
                <p className="text-[#78716C] italic">
                  {activeTrinhDi.lienKe.tySummary}
                </p>
              </div>
            </div>
          </div>

          {/* Summary assessment */}
          <div className="mt-4 rounded-lg border border-[#1E4D40]/20 bg-[#F3F8F6] px-4 py-3 text-sm text-[#1E4D40]">
            <strong>Tổng kết vị thế:</strong> {activeTrinhDi.overallAssessment}
          </div>

          {/* 3 Câu hỏi tự vấn đạo lý */}
          <div className="mt-5 rounded-xl border border-[#1E4D40]/30 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1E4D40]">
              <HelpCircle className="h-4 w-4" />
              <span>3 Câu hỏi tự vấn đạo lý cho hoàn cảnh của bạn</span>
            </div>
            <ol className="space-y-3">
              {activeTrinhDi.reflectionQuestions.map((q, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#292524]"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1E4D40] text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <span>{q}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      {/* Personal Reflection Note (Saved to localStorage) */}
      <section className="rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-classical text-lg font-bold text-[#1C1917]">
              Ghi Chú Chiêm Nghiệm Cá Nhân
            </h3>
            <p className="text-xs text-[#78716C]">
              Ghi lại suy ngẫm, quyết định thực tế của bạn và đối chiếu lại theo thời gian
              (tự động lưu trong trình duyệt).
            </p>
          </div>
          {noteSavedIndicator && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1E4D40]/10 px-2.5 py-1 text-xs font-medium text-[#1E4D40]">
              <Save className="h-3 w-3" />
              Đã lưu
            </span>
          )}
        </div>
        <textarea
          rows={4}
          value={note}
          onChange={(e) => handleNoteChange(e.target.value)}
          placeholder="Ghi lại điều bạn rút ra từ 3 câu hỏi tự vấn ở trên, hành động cụ thể bạn dự định thực hiện..."
          className="w-full rounded-lg border border-[#D8CFC0] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E4D40] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E4D40]/15"
        />
      </section>
    </div>
  );
}
