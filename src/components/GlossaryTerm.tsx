import { useEffect, useRef, useState } from 'react';
import { GLOSSARY, type GlossaryKey } from '../data/glossary';

interface GlossaryTermProps {
  term: GlossaryKey;
  children?: React.ReactNode;
  className?: string;
}

export function GlossaryTerm({
  term,
  children,
  className = '',
}: GlossaryTermProps) {
  const entry = GLOSSARY[term];
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  if (!entry) {
    return <span className={className}>{children}</span>;
  }

  return (
    <span
      ref={wrapperRef}
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={`inline cursor-help border-b border-dotted border-[#B45309]/70 font-medium text-inherit transition-colors hover:border-[#991B1B] hover:text-[#991B1B] focus:outline-none ${className}`}
        aria-expanded={open}
        aria-label={`Giải thích thuật ngữ ${entry.term}`}
      >
        {children ?? entry.term}
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-50 mb-2 w-72 -translate-x-1/2 rounded-xl border border-[#D8CFC0] bg-[#1C1917] p-3.5 text-left text-xs font-normal normal-case tracking-normal text-[#F8F5F0] shadow-lg sm:w-80"
        >
          <span className="block font-classical text-sm font-bold text-[#FCD34D]">
            {entry.term} — {entry.plainTitle}
          </span>
          <span className="mt-1.5 block leading-relaxed text-[#E7E5E4]">
            {entry.shortMeaning}
          </span>
          <span className="mt-2 block rounded-md bg-white/10 px-2.5 py-1.5 text-[11px] leading-relaxed text-[#D6D3D1]">
            <strong className="text-[#FDE68A]">Dễ hiểu:</strong> {entry.example}
          </span>
        </span>
      )}
    </span>
  );
}
