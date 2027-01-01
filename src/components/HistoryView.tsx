import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Download,
  FileText,
  History,
  Search,
  Trash2,
} from 'lucide-react';
import { buildFullReading } from '../engine/reading';
import { exportReadingToMarkdown } from '../engine/markdownExport';
import type { SavedReading } from '../engine/types';
import { HexagramSVG } from './HexagramSVG';

interface HistoryViewProps {
  history: SavedReading[];
  onOpenReading: (record: SavedReading) => void;
  onDeleteReading: (id: string) => void;
  onClearHistory: () => void;
  onStartNew: () => void;
}

export function HistoryView({
  history,
  onOpenReading,
  onDeleteReading,
  onClearHistory,
  onStartNew,
}: HistoryViewProps) {
  const [search, setSearch] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const enriched = useMemo(() => {
    return history.map((record) => ({
      record,
      reading: buildFullReading(record.lines),
    }));
  }, [history]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return enriched;
    return enriched.filter(({ record, reading }) => {
      const hay = [
        record.question,
        record.note,
        reading.primaryHexagram.name,
        reading.changedHexagram?.name ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [enriched, search]);

  const handleDownload = (
    e: React.MouseEvent,
    record: SavedReading,
    reading: ReturnType<typeof buildFullReading>
  ) => {
    e.stopPropagation();
    const md = exportReadingToMarkdown({
      question: record.question,
      createdAt: record.createdAt,
      reading,
      note: record.note,
    });
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kinh-dich-que-${reading.primaryHexagram.number}-${record.createdAt.slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (history.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] p-10 text-center space-y-4 animate-fade-up">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F2ECE2] text-[#78716C]">
          <History className="h-6 w-6" />
        </div>
        <h2 className="font-classical text-2xl font-bold text-[#1C1917]">
          Chưa Có Lịch Sử Chiêm Nghiệm
        </h2>
        <p className="text-sm leading-relaxed text-[#57534E]">
          Mỗi lần bạn lập quẻ, kết quả luận giải 3 tầng cùng ghi chú tự vấn sẽ được
          lưu tự động tại trình duyệt này để bạn đối chiếu lại theo thời gian.
        </p>
        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1C1917] px-5 py-2.5 text-sm font-semibold text-[#F8F5F0] hover:bg-[#292524]"
        >
          <span>Lập quẻ đầu tiên</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
            Lưu trữ cục bộ (localStorage)
          </p>
          <h1 className="font-classical text-2xl font-bold text-[#1C1917] sm:text-3xl">
            Nhật Ký Chiêm Nghiệm ({history.length})
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {confirmClear ? (
            <div className="flex items-center gap-2 rounded-lg border border-[#991B1B]/40 bg-[#FDF8F6] px-3 py-1.5 text-xs">
              <span className="text-[#991B1B] font-medium">Xóa toàn bộ?</span>
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="rounded bg-[#991B1B] px-2 py-0.5 font-semibold text-white"
              >
                Xác nhận
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="text-[#57534E] hover:text-[#1C1917]"
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD0] bg-[#FFFDF9] px-3 py-2 text-xs font-medium text-[#78716C] hover:border-[#991B1B] hover:text-[#991B1B]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Xóa tất cả</span>
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A8A29E]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên quẻ, câu hỏi hoặc ghi chú chiêm nghiệm..."
          className="w-full rounded-lg border border-[#D8CFC0] bg-[#FFFDF9] py-2.5 pl-10 pr-4 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1C1917] focus:outline-none"
        />
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.map(({ record, reading }) => {
          const { primaryHexagram, changedHexagram, chuHy } = reading;
          return (
            <article
              key={record.id}
              onClick={() => onOpenReading(record)}
              className="group cursor-pointer rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] p-4 shadow-xs transition-all hover:border-[#B45309]/60 hover:shadow-sm sm:p-5"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex items-center gap-1.5">
                    <HexagramSVG
                      binary={primaryHexagram.binary}
                      castLines={record.lines}
                      rulingLine={primaryHexagram.vuongBat.primaryRulingLine}
                      compact
                    />
                    {changedHexagram && (
                      <>
                        <ArrowRight className="h-3.5 w-3.5 text-[#A8A29E]" />
                        <HexagramSVG
                          binary={changedHexagram.binary}
                          rulingLine={changedHexagram.vuongBat.primaryRulingLine}
                          compact
                        />
                      </>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-classical text-lg font-bold text-[#1C1917] group-hover:text-[#991B1B] transition-colors">
                        #{primaryHexagram.number} {primaryHexagram.name}
                        {changedHexagram ? ` ➔ ${changedHexagram.name}` : ''}
                      </h3>
                      <span className="rounded-full bg-[#F2ECE2] px-2 py-0.5 text-[11px] font-medium text-[#57534E]">
                        {chuHy.movingCount} hào động
                      </span>
                    </div>

                    <p className="text-sm text-[#292524] line-clamp-2">
                      {record.question || (
                        <span className="italic text-[#78716C]">
                          (Quẻ chiêm nghiệm tổng quan)
                        </span>
                      )}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs text-[#78716C]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(record.createdAt).toLocaleString('vi-VN')}
                      </span>
                      {record.note.trim() && (
                        <span className="inline-flex items-center gap-1 text-[#1E4D40]">
                          <FileText className="h-3.5 w-3.5" />
                          Có ghi chú chiêm nghiệm
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={(e) => handleDownload(e, record, reading)}
                    className="rounded-md border border-[#E5DDD0] bg-[#FAF7F2] p-2 text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]"
                    title="Tải file Markdown"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteReading(record.id);
                    }}
                    className="rounded-md border border-[#E5DDD0] bg-[#FAF7F2] p-2 text-[#57534E] hover:border-[#991B1B] hover:text-[#991B1B]"
                    title="Xóa bản ghi"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-[#78716C]">
            Không tìm thấy quẻ nào khớp với từ khóa “{search}”.
          </p>
        )}
      </div>
    </div>
  );
}
