import { useCallback, useEffect, useState } from 'react';
import type { CastLine, SavedReading } from '../engine/types';

const STORAGE_KEY = 'kinh_dich_nghia_ly_history_v1';

function loadHistory(): SavedReading[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as SavedReading[];
  } catch {
    return [];
  }
}

export function useHistory() {
  const [history, setHistory] = useState<SavedReading[]>(() => loadHistory());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Bỏ qua nếu bộ nhớ localStorage bị giới hạn
    }
  }, [history]);

  const addReading = useCallback(
    (params: {
      question: string;
      mode: 'coins' | 'manual';
      lines: CastLine[];
    }): SavedReading => {
      const record: SavedReading = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `kd_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
        question: params.question.trim(),
        mode: params.mode,
        lines: params.lines,
        note: '',
      };
      setHistory((prev) => [record, ...prev]);
      return record;
    },
    []
  );

  const updateNote = useCallback((id: string, note: string) => {
    setHistory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, note } : item))
    );
  }, []);

  const deleteReading = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return {
    history,
    addReading,
    updateNote,
    deleteReading,
    clearHistory,
  };
}
