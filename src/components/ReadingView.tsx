import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Download,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  Info,
  Layers,
  RotateCcw,
  Save,
  Scale,
  Sparkles,
} from 'lucide-react';
import { TRIGRAMS } from '../data';
import { exportReadingToMarkdown } from '../engine/markdownExport';
import {
  buildAiPrompt,
  buildPlainSummary,
  buildStanceCards,
} from '../engine/plainSummary';
import { analyzeTrinhDi } from '../engine/trinhDi';
import type { FullReading, LinePosition } from '../engine/types';
import { GlossaryTerm } from './GlossaryTerm';
import { HexagramSVG } from './HexagramSVG';

const READING_MODE_KEY = 'kinh_dich_reading_mode_v1';

type ReadingMode = 'beginner' | 'scholar';
type ActiveStep = 1 | 2 | 3;

interface ReadingViewProps {
  question: string;
  createdAt?: string;
  reading: FullReading;
  note: string;
  onChangeNote: (note: string) => void;
  onNewCasting: () => void;
  onOpenGuide: () => void;
}

function ClassicalQuoteToggle({
  original,
  alwaysExpanded,
}: {
  original: string;
  alwaysExpanded: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  if (alwaysExpanded) {
    return (
      <blockquote className="mt-3 border-l-2 border-[#991B1B]/60 pl-4 font-classical text-base italic text-[#1C1917]">
        “{original}”
      </blockquote>
    );
  }

  return (
    <div className="mt-2.5">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="inline-flex items-center gap-1 text-xs font-medium text-[#78716C] hover:text-[#1C1917]"
      >
        {expanded ? (
          <ChevronUp className="h-3.5 w-3.5" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5" />
        )}
        <span>{expanded ? 'Ẩn nguyên văn Hán-Việt' : 'Xem nguyên văn Hán-Việt'}</span>
      </button>
      {expanded && (
        <blockquote className="mt-2 border-l-2 border-[#991B1B]/50 pl-3.5 font-classical text-sm italic text-[#44403C]">
          “{original}”
        </blockquote>
      )}
    </div>
  );
}

export function ReadingView({
  question,
  createdAt,
  reading,
  note,
  onChangeNote,
  onNewCasting,
  onOpenGuide,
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

  const [mode, setMode] = useState<ReadingMode>(() => {
    try {
      const saved = localStorage.getItem(READING_MODE_KEY);
      return saved === 'scholar' ? 'scholar' : 'beginner';
    } catch {
      return 'beginner';
    }
  });
  const [activeStep, setActiveStep] = useState<ActiveStep>(1);
  const [showMutual, setShowMutual] = useState(false);
  const [showVisualInBeginner, setShowVisualInBeginner] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [noteSavedIndicator, setNoteSavedIndicator] = useState(false);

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

  const plainSummary = useMemo(() => buildPlainSummary(reading), [reading]);
  const activeStanceCards = useMemo(
    () => buildStanceCards(activeTrinhDi),
    [activeTrinhDi]
  );

  const isBeginner = mode === 'beginner';

  const handleSelectMode = (nextMode: ReadingMode) => {
    setMode(nextMode);
    try {
      localStorage.setItem(READING_MODE_KEY, nextMode);
    } catch {
      // ignore storage errors
    }
  };

  const primaryFocalLines = chuHy.focusItems
    .filter((f) => f.hexagramSource === 'ban_quai' && f.linePosition)
    .map((f) => f.linePosition as LinePosition);

  const changedFocalLines = chuHy.focusItems
    .filter((f) => f.hexagramSource === 'chi_quai' && f.linePosition)
    .map((f) => f.linePosition as LinePosition);

  const handleCopyAiPrompt = async () => {
    const promptText = buildAiPrompt({
      question,
      reading,
      note,
    });
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 3000);
    } catch {
      // Fallback: download prompt as .txt
      const blob = new Blob([promptText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prompt-kinh-dich-que-${primaryHexagram.number}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleCopyMarkdown = async () => {
    const md = exportReadingToMarkdown({
      question,
      createdAt,
      reading,
      note,
    });
    try {
      await navigator.clipboard.writeText(md);
      setCopiedMd(true);
      window.setTimeout(() => setCopiedMd(false), 2200);
    } catch {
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

  const showLayer1 = !isBeginner || activeStep === 1;
  const showLayer2 = !isBeginner || activeStep === 2;
  const showLayer3 = !isBeginner || activeStep === 3;

  return (
    <div className="mx-auto max-w-5xl space-y-7 animate-fade-up">
      {/* Header & Action Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
            Kết quả luận giải Nghĩa lý học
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
            onClick={handleCopyAiPrompt}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#991B1B] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#7F1D1D]"
            title="Đóng gói câu hỏi + 3 tầng luận giải để dán sang Gemini hoặc ChatGPT"
          >
            {copiedPrompt ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Đã chép Prompt AI!</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Chép Prompt hỏi AI</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CFC0] bg-[#FFFDF9] px-3 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#1C1917]"
          >
            {copiedMd ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#1E4D40]" />
                <span className="text-[#1E4D40]">Đã chép .md</span>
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CFC0] bg-[#FFFDF9] px-3 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#1C1917]"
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

      {/* Reading Mode Toggle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#57534E]">Chế độ đọc:</span>
          <div className="inline-flex rounded-lg border border-[#E5DDD0] bg-[#F8F5F0] p-0.5">
            <button
              type="button"
              onClick={() => handleSelectMode('beginner')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                isBeginner
                  ? 'bg-[#1E4D40] text-white shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Dễ hiểu (Người mới)</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectMode('scholar')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                !isBeginner
                  ? 'bg-[#1C1917] text-[#F8F5F0] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Học thuật (Đầy đủ)</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#78716C]">
          <span className="hidden sm:inline">
            Mẹo: Chạm vào từ có{' '}
            <span className="border-b border-dotted border-[#B45309] text-[#44403C]">
              gạch chân nét đứt
            </span>{' '}
            để xem giải thích nhanh.
          </span>
          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1 font-medium text-[#92400E] hover:underline"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Hướng dẫn 2 phút</span>
          </button>
        </div>
      </div>

      {/* Question Card */}
      {question.trim() && (
        <div className="rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] px-5 py-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
            Câu hỏi bạn đang chiêm nghiệm
          </p>
          <p className="mt-1 font-classical text-base text-[#1C1917]">
            “{question.trim()}”
          </p>
        </div>
      )}

      {/* ================================================================= */}
      {/* HỘP TÓM TẮT ĐỜI THƯỜNG (HIỂN THỊ NỔI BẬT Ở ĐẦU TRANG)             */}
      {/* ================================================================= */}
      <section className="rounded-2xl border border-[#1E4D40]/25 bg-gradient-to-br from-[#FFFDF9] via-[#FAF8F3] to-[#F3F8F6] p-6 shadow-xs sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1E4D40]/10 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#1E4D40]">
              <Sparkles className="h-3 w-3" />
              Tóm tắt đời thường (Đọc nhanh trong 30 giây)
            </span>
            <h2 className="mt-2 font-classical text-xl font-bold text-[#1C1917] sm:text-2xl">
              {plainSummary.situationTitle}
            </h2>
          </div>

          {/* Mini hexagram badges */}
          <div className="flex items-center gap-2 rounded-xl border border-[#E5DDD0] bg-white/80 px-3 py-2">
            <HexagramSVG
              binary={primaryHexagram.binary}
              castLines={lines}
              rulingLine={primaryHexagram.vuongBat.primaryRulingLine}
              compact
            />
            {changedHexagram && (
              <>
                <ArrowRight className="h-4 w-4 text-[#991B1B]" />
                <HexagramSVG
                  binary={changedHexagram.binary}
                  rulingLine={changedHexagram.vuongBat.primaryRulingLine}
                  compact
                />
              </>
            )}
          </div>
        </div>

        {/* 3 plain-Vietnamese takeaway cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#E5DDD0] bg-white/90 p-4 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
              1. Tình thế hiện tại
            </p>
            <p className="text-sm leading-relaxed text-[#292524]">
              {plainSummary.situationDesc}
            </p>
          </div>

          <div className="rounded-xl border border-[#991B1B]/25 bg-[#FDF8F6] p-4 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#991B1B]">
              2. {plainSummary.keyActionTitle}
            </p>
            <p className="text-sm leading-relaxed text-[#1C1917]">
              {plainSummary.keyActionDesc}
            </p>
            {plainSummary.secondaryActionDesc && (
              <p className="pt-1 text-xs leading-relaxed text-[#57534E]">
                {plainSummary.secondaryActionDesc}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-[#B45309]/25 bg-[#FFFBEB] p-4 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
              3. {plainSummary.trajectoryTitle}
            </p>
            <p className="text-sm leading-relaxed text-[#292524]">
              {plainSummary.trajectoryDesc}
            </p>
            <p className="pt-1 text-xs leading-relaxed text-[#78350F]">
              {plainSummary.bigPictureReminder}
            </p>
          </div>
        </div>

        {/* 4 Everyday Stance Cards (Plain-language Trình Di) */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
            Thế đứng hiện tại của bạn (Tóm lược từ ma trận vị thế):
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {plainSummary.stanceCards.map((card) => {
              const badgeClass =
                card.tone === 'positive'
                  ? 'bg-[#1E4D40]/12 text-[#1E4D40]'
                  : card.tone === 'caution'
                    ? 'bg-[#991B1B]/10 text-[#991B1B]'
                    : 'bg-[#E5DDD0]/80 text-[#44403C]';
              return (
                <div
                  key={card.label}
                  className="rounded-xl border border-[#E5DDD0] bg-white/90 p-3.5 space-y-1.5"
                >
                  <p className="text-[11px] font-medium text-[#78716C]">
                    {card.label}
                  </p>
                  <p
                    className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${badgeClass}`}
                  >
                    {card.verdict}
                  </p>
                  <p className="text-xs leading-relaxed text-[#44403C]">
                    {card.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Prompt Helper Callout */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D8CFC0] bg-white/90 px-4 py-3">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#1C1917]">
              Muốn giải thích sát vào hoàn cảnh riêng của bạn hơn?
            </p>
            <p className="text-xs text-[#57534E]">
              Nhấn nút bên cạnh để chép sẵn câu hỏi + toàn bộ dữ liệu quẻ, rồi dán vào{' '}
              <strong>Gemini</strong> hoặc <strong>ChatGPT</strong> để nhận lời tư vấn
              đời thường cụ thể.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyAiPrompt}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-[#991B1B] bg-[#FDF8F6] px-3.5 py-2 text-xs font-semibold text-[#991B1B] transition-colors hover:bg-[#991B1B] hover:text-white"
          >
            {copiedPrompt ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Đã chép! Dán sang Gemini / ChatGPT</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Chép Prompt hỏi AI</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* ================================================================= */}
      {/* BIỂU ĐỒ QUẺ SVG TƯƠNG TÁC (GỌN GÀNG TRONG CHẾ ĐỘ NGƯỜI MỚI)        */}
      {/* ================================================================= */}
      <section className="rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] p-5 shadow-xs sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-classical text-base font-bold text-[#1C1917]">
              Biểu Đồ Tượng Quẻ (
              <GlossaryTerm term="ban_quai">Bản quái</GlossaryTerm>
              {changedHexagram && (
                <>
                  {' '}
                  ➔ <GlossaryTerm term="chi_quai">Chi quái</GlossaryTerm>
                </>
              )}
              )
            </h3>
            <p className="text-xs text-[#78716C]">
              {isBeginner && !showVisualInBeginner
                ? 'Đã thu gọn để màn hình nhẹ nhàng hơn — nhấn để mở biểu đồ chi tiết 6 hào và đường nối Tương ứng.'
                : 'Di chuột lên từng hào để xem đường nối Tương ứng, hoặc bấm vào một hào để soi chiếu riêng ở Tầng 3.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {(!isBeginner || showVisualInBeginner) && (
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
                <span>
                  {showMutual ? 'Ẩn Hỗ quái' : 'Xem Hỗ quái (phụ)'}
                </span>
              </button>
            )}

            {isBeginner && (
              <button
                type="button"
                onClick={() => setShowVisualInBeginner((v) => !v)}
                className="inline-flex items-center gap-1 rounded-md border border-[#D8CFC0] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1917] hover:border-[#1C1917]"
              >
                {showVisualInBeginner ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    <span>Thu gọn biểu đồ</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    <span>Mở biểu đồ 6 hào</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {(!isBeginner || showVisualInBeginner) && (
          <>
            <div className="flex flex-wrap items-center gap-3 border-t border-[#ECE4D7] pt-3 text-xs text-[#57534E]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#991B1B]" />
                <GlossaryTerm term="hao_dong">Hào động</GlossaryTerm> / Trọng tâm Chu Hy
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#B45309]" />
                <GlossaryTerm term="chu_hao">Chủ hào</GlossaryTerm> Vương Bật
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#1E4D40]" />
                Hào đang soi chiếu Trình Di
              </span>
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
                  Trên: {upperPrimary.name} ({upperPrimary.nature}) · Dưới:{' '}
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
                    onSelectLine={(pos) => {
                      setCustomInspection({ source: 'ban_quai', position: pos });
                      if (isBeginner) setActiveStep(3);
                    }}
                  />
                </div>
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
                    Trên: {upperChanged.name} ({upperChanged.nature}) · Dưới:{' '}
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
                      onSelectLine={(pos) => {
                        setCustomInspection({ source: 'chi_quai', position: pos });
                        if (isBeginner) setActiveStep(3);
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Hỗ quái */}
              {showMutual && (
                <div className="flex flex-col items-center rounded-xl border border-dashed border-[#D8CFC0] bg-[#F8F5F0] p-4 text-center">
                  <span className="rounded-full bg-[#E5DDD0] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#44403C]">
                    <GlossaryTerm term="ho_quai">Hỗ quái</GlossaryTerm> · Quẻ #
                    {mutualHexagram.number}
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
                    <strong>Mạch ngầm bên trong:</strong> {mutualHexagram.vuongBat.theme}
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </section>

      {/* ================================================================= */}
      {/* STEPPER BAR IN BEGINNER MODE (MỞ TỪNG BƯỚC ĐỂ KHÔNG BỊ NGỢP)       */}
      {/* ================================================================= */}
      {isBeginner && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
            Đọc sâu từng bước (chọn từng tầng để xem gọn gàng):
          </p>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {[
              {
                step: 1 as ActiveStep,
                title: 'Bước 1 · Điểm cần chú ý',
                subtitle: 'Chu Hy — Lọc đúng 1–2 câu trọng tâm',
                activeStyle: 'border-[#991B1B] bg-[#FDF8F6] text-[#991B1B]',
                badgeStyle: 'bg-[#991B1B] text-white',
              },
              {
                step: 2 as ActiveStep,
                title: 'Bước 2 · Bức tranh lớn',
                subtitle: 'Vương Bật — Quy luật chung của thời thế',
                activeStyle: 'border-[#B45309] bg-[#FFFBEB] text-[#92400E]',
                badgeStyle: 'bg-[#B45309] text-white',
              },
              {
                step: 3 as ActiveStep,
                title: 'Bước 3 · Thế đứng & Tự vấn',
                subtitle: 'Trình Di — 4 góc nhìn & 3 câu hỏi tự ngẫm',
                activeStyle: 'border-[#1E4D40] bg-[#F3F8F6] text-[#1E4D40]',
                badgeStyle: 'bg-[#1E4D40] text-white',
              },
            ].map((tab) => {
              const isSelected = activeStep === tab.step;
              return (
                <button
                  key={tab.step}
                  type="button"
                  onClick={() => setActiveStep(tab.step)}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                    isSelected
                      ? `${tab.activeStyle} shadow-xs`
                      : 'border-[#E5DDD0] bg-[#FFFDF9] text-[#57534E] hover:border-[#C7BCAE]'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      isSelected ? tab.badgeStyle : 'bg-[#E5DDD0] text-[#44403C]'
                    }`}
                  >
                    {tab.step}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold">{tab.title}</p>
                    <p className="mt-0.5 text-[11px] opacity-85">{tab.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SEQUENTIAL 3-LAYER SCHOLARLY ANALYSIS                             */}
      {/* ================================================================= */}
      <div className="relative space-y-6">
        {!isBeginner && (
          <div
            className="pointer-events-none absolute left-7 top-12 bottom-12 hidden w-px bg-gradient-to-b from-[#991B1B]/40 via-[#B45309]/40 to-[#1E4D40]/40 md:block"
            aria-hidden="true"
          />
        )}

        {/* =============================================================== */}
        {/* TẦNG 1: CHU HY — "CHỈ ĐIỂM"                                     */}
        {/* =============================================================== */}
        {showLayer1 && (
          <section className="relative rounded-xl border border-[#E5DDD0] border-l-4 border-l-[#991B1B] bg-[#FFFDF9] p-6 shadow-xs sm:p-7 animate-fade-up">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#991B1B] text-white font-classical text-lg font-bold shadow-xs">
                  1
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
                    Tầng 1 · Chu Hy — “Chỉ Điểm” (
                    <GlossaryTerm term="khao_bien_chiem">
                      7 Quy tắc Khảo biến chiêm
                    </GlossaryTerm>
                    )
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

                  {isBeginner ? (
                    <>
                      <div className="mt-3 space-y-2 text-sm leading-relaxed">
                        <p className="font-medium text-[#1C1917]">
                          <strong className="text-[#991B1B]">Ý nghĩa thực tế:</strong>{' '}
                          {item.meaning}
                        </p>
                        <p className="text-[#44403C]">
                          <strong className="text-[#57534E]">Dịch sát lời kinh:</strong>{' '}
                          {item.translation}
                        </p>
                      </div>
                      <ClassicalQuoteToggle
                        original={item.original}
                        alwaysExpanded={false}
                      />
                    </>
                  ) : (
                    <>
                      <ClassicalQuoteToggle
                        original={item.original}
                        alwaysExpanded={true}
                      />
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
                    </>
                  )}
                </div>
              ))}
            </div>

            {isBeginner && (
              <div className="mt-5 flex justify-end border-t border-[#ECE4D7] pt-4">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#B45309] px-4 py-2 text-xs font-semibold text-white hover:bg-[#92400E]"
                >
                  <span>Tiếp theo: Bước 2 — Xem bức tranh lớn (Vương Bật)</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </section>
        )}

        {/* =============================================================== */}
        {/* TẦNG 2: VƯƠNG BẬT — "ĐỊNH KHUNG"                                */}
        {/* =============================================================== */}
        {showLayer2 && (
          <section className="relative rounded-xl border border-[#E5DDD0] border-l-4 border-l-[#B45309] bg-[#FFFDF9] p-6 shadow-xs sm:p-7 animate-fade-up">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#B45309] text-white font-classical text-lg font-bold shadow-xs">
                  2
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                    Tầng 2 · Vương Bật — “Định Khung” (Nguyên tắc{' '}
                    <GlossaryTerm term="chu_hao">Chủ hào</GlossaryTerm>)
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
                  <GlossaryTerm term="dai_tuong">Đại Tượng truyện</GlossaryTerm> &amp;
                  Chủ đề lớn
                </p>
                <p className="text-sm font-medium leading-relaxed text-[#1C1917]">
                  {vuongBat.daiTuong.meaning}
                </p>
                <p className="text-xs text-[#92400E]">
                  <strong>Trục thời thế:</strong> {vuongBat.theme}
                </p>
                <ClassicalQuoteToggle
                  original={vuongBat.daiTuong.original}
                  alwaysExpanded={!isBeginner}
                />
              </div>

              {/* Chủ hào Vương Bật */}
              <div className="rounded-xl border border-[#B45309]/25 bg-[#FEFBF3] p-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                  <GlossaryTerm term="chu_hao">Chủ hào</GlossaryTerm> Bản quái — Hào{' '}
                  {vuongBat.primaryRulingLine} ({vuongBat.rulingLineData.label})
                </p>
                <p className="text-sm leading-relaxed text-[#1C1917]">
                  {vuongBat.rulingLineData.meaning}
                </p>
                <p className="text-xs leading-relaxed text-[#57534E]">
                  <strong>Vì sao là Chủ hào:</strong> {vuongBat.rationale}
                </p>
                <ClassicalQuoteToggle
                  original={vuongBat.rulingLineData.original}
                  alwaysExpanded={!isBeginner}
                />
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

            {isBeginner && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECE4D7] pt-4">
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CFC0] bg-white px-3.5 py-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Quay lại Bước 1</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E4D40] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A30]"
                >
                  <span>Tiếp theo: Bước 3 — Soi thế đứng &amp; 3 câu hỏi tự vấn</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </section>
        )}

        {/* =============================================================== */}
        {/* TẦNG 3: TRÌNH DI — "GIẢNG NGHĨA & SOI CHIẾU QUAN HỆ"            */}
        {/* =============================================================== */}
        {showLayer3 && (
          <section className="relative rounded-xl border border-[#E5DDD0] border-l-4 border-l-[#1E4D40] bg-[#FFFDF9] p-6 shadow-xs sm:p-7 animate-fade-up">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1E4D40] text-white font-classical text-lg font-bold shadow-xs">
                  3
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1E4D40]">
                    Tầng 3 · Trình Di — “Giảng Nghĩa &amp; Soi Chiếu Quan Hệ”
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
                  {activeTrinhDi.isYang ? 'Hào Dương (Chủ động)' : 'Hào Âm (Mềm mỏng)'} ·{' '}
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
                Vì Tầng 1 chỉ điểm vào{' '}
                <GlossaryTerm term="thoan_tu">Thoán từ</GlossaryTerm> của toàn quẻ, Tầng
                3 tự động soi chiếu vị thế của{' '}
                <strong>
                  <GlossaryTerm term="chu_hao">Chủ hào</GlossaryTerm> (Hào{' '}
                  {activeTrinhDi.linePosition})
                </strong>{' '}
                làm điểm tựa hành xử.
              </div>
            )}

            {/* 4-Pillar Positional Matrix */}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {/* 1. Đương vị */}
              <div className="rounded-xl border border-[#ECE4D7] bg-[#FAF7F2] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                    1. <GlossaryTerm term="duong_vi">Đương vị</GlossaryTerm> (Đúng vai
                    trò?)
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      activeTrinhDi.duongVi.isProper
                        ? 'bg-[#1E4D40]/12 text-[#1E4D40]'
                        : 'bg-[#B45309]/12 text-[#92400E]'
                    }`}
                  >
                    {isBeginner
                      ? activeStanceCards[0].verdict
                      : activeTrinhDi.duongVi.label}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#44403C]">
                  {isBeginner
                    ? activeStanceCards[0].detail
                    : activeTrinhDi.duongVi.explanation}
                </p>
              </div>

              {/* 2. Đắc trung */}
              <div className="rounded-xl border border-[#ECE4D7] bg-[#FAF7F2] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                    2. <GlossaryTerm term="dac_trung">Đắc trung</GlossaryTerm> (Giữ cân
                    bằng?)
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      activeTrinhDi.dacTrung.isCentral
                        ? 'bg-[#1E4D40]/12 text-[#1E4D40]'
                        : 'bg-[#E5DDD0] text-[#57534E]'
                    }`}
                  >
                    {isBeginner
                      ? activeStanceCards[1].verdict
                      : activeTrinhDi.dacTrung.label}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#44403C]">
                  {isBeginner
                    ? activeStanceCards[1].detail
                    : activeTrinhDi.dacTrung.explanation}
                </p>
              </div>

              {/* 3. Tương ứng */}
              <div className="rounded-xl border border-[#ECE4D7] bg-[#FAF7F2] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                    3. <GlossaryTerm term="tuong_ung">Tương ứng</GlossaryTerm> (Hào{' '}
                    {activeTrinhDi.linePosition} ↔ Hào{' '}
                    {activeTrinhDi.tuongUng.partnerPosition})
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      activeTrinhDi.tuongUng.hasResonance
                        ? 'bg-[#1E4D40]/12 text-[#1E4D40]'
                        : 'bg-[#E5DDD0] text-[#57534E]'
                    }`}
                  >
                    {isBeginner
                      ? activeStanceCards[2].verdict
                      : activeTrinhDi.tuongUng.label}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#44403C]">
                  {isBeginner
                    ? activeStanceCards[2].detail
                    : activeTrinhDi.tuongUng.explanation}
                </p>
              </div>

              {/* 4. Thừa / Thừa / Tỷ */}
              <div className="rounded-xl border border-[#ECE4D7] bg-[#FAF7F2] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                    4. <GlossaryTerm term="thua_cuong">Thừa</GlossaryTerm> ·{' '}
                    <GlossaryTerm term="thua_duong">Thừa</GlossaryTerm> ·{' '}
                    <GlossaryTerm term="ty">Tỷ</GlossaryTerm> (Người kề cận)
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E5DDD0]/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#44403C]">
                    <Layers className="h-3 w-3" />
                    {isBeginner ? activeStanceCards[3].verdict : 'Quan hệ liền kề'}
                  </span>
                </div>
                {isBeginner ? (
                  <p className="text-sm leading-relaxed text-[#44403C]">
                    {activeStanceCards[3].detail}
                  </p>
                ) : (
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
                )}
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

            {isBeginner && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECE4D7] pt-4">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CFC0] bg-white px-3.5 py-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Quay lại Bước 2</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectMode('scholar')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#1C1917]"
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>Chuyển sang chế độ Học thuật để xem cả 3 tầng cùng lúc</span>
                </button>
              </div>
            )}
          </section>
        )}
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
