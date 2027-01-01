import type {
  ChuHyResult,
  HexagramData,
  VuongBatComparison,
  VuongBatResult,
} from './types';

const MANDATORY_DIFF_EXPLANATION =
  'Hào động cho biết tình huống cụ thể đang diễn biến, nhưng Chủ hào cho biết quy luật chung của cả thời thế mà bạn phải tuân theo.';

/**
 * Tầng 2: Vương Bật — "Định khung" (Nguyên tắc Chủ hào theo Chu Dịch lược lệ).
 */
export function evaluateVuongBat(
  primaryHexagram: HexagramData,
  chuHy: ChuHyResult
): VuongBatResult {
  const { primaryRulingLine, secondaryRulingLine, theme, rationale } =
    primaryHexagram.vuongBat;
  const rulingLineData = primaryHexagram.lines[primaryRulingLine - 1];

  let comparison: VuongBatComparison;

  if (!chuHy.primaryLineTarget) {
    comparison = {
      status: 'whole_hexagram_focus',
      headline: `Chu Hy chỉ điểm toàn quẻ — Chủ hào Hào ${primaryRulingLine} (${rulingLineData.label}) giữ vai trò trục định hướng`,
      guidance: `Vì Tầng 1 luận trực tiếp trên Thoán từ/Dụng từ của toàn quẻ (${chuHy.ruleTitle}), Chủ hào ${primaryRulingLine} của Vương Bật đóng vai trò điểm tựa giúp bạn nhìn rõ đâu là tinh thần nòng cốt chi phối toàn bộ cục diện quẻ ${primaryHexagram.name}.`,
    };
  } else if (
    chuHy.primaryLineTarget.hexagramSource === 'ban_quai' &&
    (chuHy.primaryLineTarget.linePosition === primaryRulingLine ||
      chuHy.primaryLineTarget.linePosition === secondaryRulingLine)
  ) {
    const matchedPos = chuHy.primaryLineTarget.linePosition;
    const isPrimary = matchedPos === primaryRulingLine;
    comparison = {
      status: 'matched',
      headline: `Hào trọng tâm (Hào ${matchedPos}) trùng khớp với ${
        isPrimary ? 'Chủ hào chính' : 'Chủ hào phụ'
      } của Vương Bật`,
      guidance: `Đây là trường hợp đồng nhất giữa "biến động cục bộ" và "linh hồn toàn quẻ": tình huống bạn đang trực tiếp đối mặt nằm ngay tại trung tâm quy luật của thời thế ${primaryHexagram.name}. Mọi quyết định tại hào này có sức chi phối trực tiếp đến đại cục.`,
    };
  } else if (chuHy.primaryLineTarget.hexagramSource === 'ban_quai') {
    const focalPos = chuHy.primaryLineTarget.linePosition;
    comparison = {
      status: 'different_in_primary',
      headline: `Hào trọng tâm (Hào ${focalPos}) khác với Chủ hào (Hào ${primaryRulingLine}) của Bản quái`,
      guidance: `Trong quẻ ${primaryHexagram.name}, biến động trước mắt nằm ở Hào ${focalPos}, trong khi tinh thần cốt lõi toàn cục do Chủ hào ${primaryRulingLine} (${rulingLineData.label}) dẫn dắt. Hãy xử lý sự việc tại Hào ${focalPos} nhưng không đi ngược lại khung quy luật của Chủ hào ${primaryRulingLine}.`,
      highlightBoxText: MANDATORY_DIFF_EXPLANATION,
    };
  } else {
    const focalPos = chuHy.primaryLineTarget.linePosition;
    comparison = {
      status: 'shifted_to_changed',
      headline: `Trọng tâm Chu Hy đã chuyển sang Hào ${focalPos} của Chi quái, khác với Chủ hào (Hào ${primaryRulingLine}) của Bản quái`,
      guidance: `Do có tới ${chuHy.movingCount} hào động, cục diện đang dịch chuyển mạnh sang Chi quái (trọng tâm tại Hào ${focalPos} tĩnh). Tuy nhiên, Chủ hào ${primaryRulingLine} của Bản quái vẫn định khung xuất phát điểm và đạo lý nền tảng mà bạn cần giữ vững trong quá trình chuyển hóa.`,
      highlightBoxText: MANDATORY_DIFF_EXPLANATION,
    };
  }

  return {
    primaryRulingLine,
    secondaryRulingLine,
    rulingLineData,
    theme,
    rationale,
    daiTuong: primaryHexagram.daiTuong,
    comparison,
  };
}
