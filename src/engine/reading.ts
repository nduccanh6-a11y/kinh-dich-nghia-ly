import { resolveHexagrams } from './casting';
import { evaluateChuHy } from './chuHy';
import { evaluateVuongBat } from './vuongBat';
import { analyzeTrinhDi } from './trinhDi';
import type { CastLine, FullReading } from './types';

/**
 * Hàm tổng hợp trọn vẹn quy trình luận quẻ phân tầng 3 lớp:
 * 1. Chu Hy (Chỉ điểm — 7 quy tắc Khảo biến chiêm)
 * 2. Vương Bật (Định khung — Chủ hào & đối chiếu)
 * 3. Trình Di (Giảng nghĩa & Soi chiếu quan hệ vị thế hào)
 */
export function buildFullReading(lines: CastLine[]): FullReading {
  const { normalizedLines, primaryHexagram, changedHexagram, mutualHexagram } =
    resolveHexagrams(lines);

  const chuHy = evaluateChuHy(normalizedLines, primaryHexagram, changedHexagram);
  const vuongBat = evaluateVuongBat(primaryHexagram, chuHy);

  // Xác định hào soi chiếu ở Tầng 3:
  // - Nếu Tầng 1 chỉ định cụ thể một hào (1, 2, 4, 5 hào động): phân tích chính hào đó trên Bản quái hoặc Chi quái tương ứng.
  // - Nếu Tầng 1 chỉ điểm toàn quẻ (0, 3, 6 hào động): lấy Chủ hào của quẻ trọng tâm để soi chiếu.
  let trinhDi;
  if (chuHy.primaryLineTarget) {
    const targetHex =
      chuHy.primaryLineTarget.hexagramSource === 'chi_quai' && changedHexagram
        ? changedHexagram
        : primaryHexagram;
    trinhDi = analyzeTrinhDi(
      targetHex,
      chuHy.primaryLineTarget.hexagramSource,
      chuHy.primaryLineTarget.linePosition,
      false
    );
  } else {
    // 6 hào động (trừ Càn/Khôn) trọng tâm ở Chi quái; 0 hoặc 3 hào động trọng tâm ở Bản quái
    const useChangedAsTarget =
      chuHy.movingCount === 6 &&
      primaryHexagram.number !== 1 &&
      primaryHexagram.number !== 2 &&
      changedHexagram !== null;
    const targetHex = useChangedAsTarget ? changedHexagram : primaryHexagram;
    trinhDi = analyzeTrinhDi(
      targetHex,
      useChangedAsTarget ? 'chi_quai' : 'ban_quai',
      targetHex.vuongBat.primaryRulingLine,
      true
    );
  }

  return {
    lines: normalizedLines,
    primaryHexagram,
    changedHexagram,
    mutualHexagram,
    chuHy,
    vuongBat,
    trinhDi,
  };
}
