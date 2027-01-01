import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Search } from 'lucide-react';
import { HEXAGRAMS, TRIGRAMS } from '../data';
import type { HexagramData } from '../engine/types';
import { HexagramSVG } from './HexagramSVG';

export function HexagramLibrary() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<HexagramData | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HEXAGRAMS;
    return HEXAGRAMS.filter((h) => {
      const upper = TRIGRAMS[h.upperTrigram];
      const lower = TRIGRAMS[h.lowerTrigram];
      const text = [
        String(h.number),
        h.name,
        h.shortName,
        h.hanzi,
        upper.name,
        lower.name,
        h.vuongBat.theme,
      ]
        .join(' ')
        .toLowerCase();
      return text.includes(q);
    });
  }, [query]);

  if (selected) {
    const upper = TRIGRAMS[selected.upperTrigram];
    const lower = TRIGRAMS[selected.lowerTrigram];
    return (
      <div className="mx-auto max-w-4xl space-y-6 animate-fade-up">
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#57534E] hover:text-[#1C1917]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại danh sách 64 quẻ</span>
        </button>

        <div className="rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] p-6 shadow-xs space-y-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex justify-center sm:w-64">
              <HexagramSVG
                binary={selected.binary}
                rulingLine={selected.vuongBat.primaryRulingLine}
                secondaryRulingLine={selected.vuongBat.secondaryRulingLine}
              />
            </div>

            <div className="flex-1 space-y-2.5">
              <span className="inline-block rounded-full bg-[#F2ECE2] px-3 py-0.5 text-xs font-semibold text-[#57534E]">
                Quẻ số {selected.number} · Chu Văn Vương
              </span>
              <h1 className="font-classical text-3xl font-bold text-[#1C1917]">
                {selected.name}{' '}
                <span className="text-[#991B1B]">{selected.hanzi}</span>
              </h1>
              <p className="text-sm text-[#57534E]">
                Thượng {upper.name} ({upper.nature} {upper.unicode}) · Hạ{' '}
                {lower.name} ({lower.nature} {lower.unicode})
              </p>
              <div className="rounded-lg border border-[#B45309]/25 bg-[#FEFBF3] p-3.5 text-xs leading-relaxed text-[#44403C]">
                <p className="font-semibold text-[#92400E]">
                  Chủ hào (Vương Bật): Hào {selected.vuongBat.primaryRulingLine} (
                  {selected.lines[selected.vuongBat.primaryRulingLine - 1].label})
                </p>
                <p className="mt-1">{selected.vuongBat.rationale}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 border-t border-[#ECE4D7] pt-5">
            <div className="rounded-lg border border-[#ECE4D7] bg-[#FAF7F2] p-4 space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
                Thoán từ (Quẻ từ)
              </p>
              <p className="font-classical text-sm italic text-[#1C1917]">
                “{selected.thoanTu.original}”
              </p>
              <p className="text-xs text-[#292524]">
                <strong>Dịch nghĩa:</strong> {selected.thoanTu.translation}
              </p>
              <p className="text-xs text-[#57534E]">{selected.thoanTu.meaning}</p>
            </div>

            <div className="rounded-lg border border-[#ECE4D7] bg-[#FAF7F2] p-4 space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                Đại Tượng truyện
              </p>
              <p className="font-classical text-sm italic text-[#1C1917]">
                “{selected.daiTuong.original}”
              </p>
              <p className="text-xs leading-relaxed text-[#44403C]">
                {selected.daiTuong.meaning}
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t border-[#ECE4D7] pt-5">
            <h2 className="font-classical text-lg font-bold text-[#1C1917]">
              Lục Hào Từ (Từ Hào 6 trên xuống Hào 1 dưới)
            </h2>
            <div className="space-y-2.5">
              {[...selected.lines].reverse().map((line) => {
                const isRuling =
                  line.position === selected.vuongBat.primaryRulingLine;
                return (
                  <div
                    key={line.position}
                    className={`rounded-lg border p-4 ${
                      isRuling
                        ? 'border-[#B45309]/40 bg-[#FFFBEB]'
                        : 'border-[#ECE4D7] bg-[#FAF7F2]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-classical text-sm font-bold text-[#1C1917]">
                        Hào {line.position} · {line.label}
                      </span>
                      {isRuling && (
                        <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-semibold text-[#92400E]">
                          Chủ hào
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-classical text-sm italic text-[#292524]">
                      “{line.original}”
                    </p>
                    <p className="mt-1 text-xs text-[#44403C]">
                      <strong>Dịch nghĩa:</strong> {line.translation}
                    </p>
                    <p className="mt-0.5 text-xs text-[#57534E]">{line.meaning}</p>
                  </div>
                );
              })}

              {selected.yongText && (
                <div className="rounded-lg border border-[#991B1B]/30 bg-[#FDF8F6] p-4">
                  <p className="font-classical text-sm font-bold text-[#991B1B]">
                    {selected.yongText.label}
                  </p>
                  <p className="mt-1 font-classical text-sm italic text-[#1C1917]">
                    “{selected.yongText.original}”
                  </p>
                  <p className="mt-1 text-xs text-[#44403C]">
                    <strong>Dịch nghĩa:</strong> {selected.yongText.translation}
                  </p>
                  <p className="mt-0.5 text-xs text-[#57534E]">
                    {selected.yongText.meaning}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
            Cơ sở dữ liệu Chu Dịch chuẩn mực
          </p>
          <h1 className="font-classical text-2xl font-bold text-[#1C1917] sm:text-3xl">
            Thư Viện 64 Quẻ Kinh Dịch
          </h1>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-[#57534E]">
          <BookOpen className="h-4 w-4 text-[#B45309]" />
          Thứ tự Chu Văn Vương (1–64)
        </span>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A8A29E]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm theo số quẻ (1–64), tên quẻ (Càn, Thái, Khiêm...), Hán tự hoặc chủ đề..."
          className="w-full rounded-lg border border-[#D8CFC0] bg-[#FFFDF9] py-2.5 pl-10 pr-4 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1C1917] focus:outline-none"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((h) => {
          const upper = TRIGRAMS[h.upperTrigram];
          const lower = TRIGRAMS[h.lowerTrigram];
          return (
            <button
              key={h.number}
              type="button"
              onClick={() => setSelected(h)}
              className="group flex items-center gap-3.5 rounded-xl border border-[#E5DDD0] bg-[#FFFDF9] p-3.5 text-left transition-all hover:border-[#B45309] hover:shadow-xs"
            >
              <HexagramSVG
                binary={h.binary}
                rulingLine={h.vuongBat.primaryRulingLine}
                compact
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold text-[#78716C]">
                    #{h.number}
                  </span>
                  <span className="font-classical text-base text-[#991B1B]">
                    {h.hanzi}
                  </span>
                </div>
                <p className="truncate font-classical text-sm font-bold text-[#1C1917] group-hover:text-[#991B1B]">
                  {h.name}
                </p>
                <p className="truncate text-[11px] text-[#78716C]">
                  {upper.nature} / {lower.nature}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
