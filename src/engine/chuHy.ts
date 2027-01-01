import type {
  CastLine,
  ChuHyFocusItem,
  ChuHyResult,
  HexagramData,
  LinePosition,
} from './types';

function makeThoanFocus(
  hex: HexagramData,
  source: 'ban_quai' | 'chi_quai',
  role: 'chinh' | 'phu',
  suffixLabel?: string
): ChuHyFocusItem {
  const sourceLabel = source === 'ban_quai' ? 'Bản quái' : 'Chi quái';
  return {
    role,
    hexagramSource: source,
    hexagramNumber: hex.number,
    hexagramName: hex.name,
    targetType: 'thoan_tu',
    label: `Thoán từ ${sourceLabel} — ${hex.name}${suffixLabel ? ` (${suffixLabel})` : ''}`,
    original: hex.thoanTu.original,
    translation: hex.thoanTu.translation,
    meaning: hex.thoanTu.meaning,
  };
}

function makeLineFocus(
  hex: HexagramData,
  source: 'ban_quai' | 'chi_quai',
  position: LinePosition,
  role: 'chinh' | 'phu'
): ChuHyFocusItem {
  const line = hex.lines[position - 1];
  const sourceLabel = source === 'ban_quai' ? 'Bản quái' : 'Chi quái';
  return {
    role,
    hexagramSource: source,
    hexagramNumber: hex.number,
    hexagramName: hex.name,
    targetType: 'hao_tu',
    linePosition: position,
    label: `Hào ${position} (${line.label}) — ${sourceLabel} ${hex.name}`,
    original: line.original,
    translation: line.translation,
    meaning: line.meaning,
  };
}

/**
 * Tầng 1: Chu Hy — 7 Quy tắc Khảo biến chiêm (Chu Dịch bản nghĩa).
 */
export function evaluateChuHy(
  lines: CastLine[],
  primaryHexagram: HexagramData,
  changedHexagram: HexagramData | null
): ChuHyResult {
  const movingPositions = lines
    .filter((l) => l.isMoving)
    .map((l) => l.position)
    .sort((a, b) => a - b);

  const staticPositions = lines
    .filter((l) => !l.isMoving)
    .map((l) => l.position)
    .sort((a, b) => a - b);

  const movingCount = movingPositions.length as 0 | 1 | 2 | 3 | 4 | 5 | 6;

  switch (movingCount) {
    case 0:
      return {
        movingCount,
        movingPositions,
        staticPositions,
        ruleTitle: 'Quy tắc 0 hào động — Quẻ tĩnh hoàn toàn',
        ruleDescription:
          'Lục hào bất biến: lấy Thoán từ (Quẻ từ) của Bản quái làm trọng tâm luận giải.',
        focusItems: [makeThoanFocus(primaryHexagram, 'ban_quai', 'chinh')],
        primaryLineTarget: null,
      };

    case 1: {
      const pos = movingPositions[0];
      return {
        movingCount,
        movingPositions,
        staticPositions,
        ruleTitle: `Quy tắc 1 hào động — Hào ${pos} động`,
        ruleDescription:
          'Nhất hào biến: lấy Hào từ của hào động duy nhất đó ở Bản quái làm lời kinh trọng tâm.',
        focusItems: [makeLineFocus(primaryHexagram, 'ban_quai', pos, 'chinh')],
        primaryLineTarget: {
          hexagramSource: 'ban_quai',
          linePosition: pos,
        },
      };
    }

    case 2: {
      const lowerPos = movingPositions[0];
      const upperPos = movingPositions[1];
      return {
        movingCount,
        movingPositions,
        staticPositions,
        ruleTitle: `Quy tắc 2 hào động — Hào ${lowerPos} và Hào ${upperPos}`,
        ruleDescription:
          'Nhị hào biến: đọc cả hai Hào từ ở Bản quái, lấy hào ở trên làm chính và hào ở dưới làm phụ.',
        focusItems: [
          makeLineFocus(primaryHexagram, 'ban_quai', upperPos, 'chinh'),
          makeLineFocus(primaryHexagram, 'ban_quai', lowerPos, 'phu'),
        ],
        primaryLineTarget: {
          hexagramSource: 'ban_quai',
          linePosition: upperPos,
        },
      };
    }

    case 3: {
      if (!changedHexagram) {
        throw new Error('Thiếu Chi quái khi có 3 hào động.');
      }
      return {
        movingCount,
        movingPositions,
        staticPositions,
        ruleTitle: 'Quy tắc 3 hào động — Cân bằng giữa biến và tĩnh',
        ruleDescription:
          'Tam hào biến: lấy Thoán từ của Bản quái làm chính (hiện tại / Trinh) kết hợp với Thoán từ của Chi quái làm phụ (xu hướng / Hối).',
        focusItems: [
          makeThoanFocus(primaryHexagram, 'ban_quai', 'chinh', 'Hiện tại'),
          makeThoanFocus(changedHexagram, 'chi_quai', 'phu', 'Xu hướng biến chuyển'),
        ],
        primaryLineTarget: null,
      };
    }

    case 4: {
      if (!changedHexagram) {
        throw new Error('Thiếu Chi quái khi có 4 hào động.');
      }
      const lowerStatic = staticPositions[0];
      const upperStatic = staticPositions[1];
      return {
        movingCount,
        movingPositions,
        staticPositions,
        ruleTitle: `Quy tắc 4 hào động — Xét 2 hào tĩnh (Hào ${lowerStatic}, Hào ${upperStatic}) ở Chi quái`,
        ruleDescription:
          'Tứ hào biến: chuyển sang xét 2 hào tĩnh ở Chi quái, lấy hào tĩnh ở dưới làm chính và hào tĩnh ở trên làm phụ.',
        focusItems: [
          makeLineFocus(changedHexagram, 'chi_quai', lowerStatic, 'chinh'),
          makeLineFocus(changedHexagram, 'chi_quai', upperStatic, 'phu'),
        ],
        primaryLineTarget: {
          hexagramSource: 'chi_quai',
          linePosition: lowerStatic,
        },
      };
    }

    case 5: {
      if (!changedHexagram) {
        throw new Error('Thiếu Chi quái khi có 5 hào động.');
      }
      const onlyStatic = staticPositions[0];
      return {
        movingCount,
        movingPositions,
        staticPositions,
        ruleTitle: `Quy tắc 5 hào động — Xét hào tĩnh duy nhất (Hào ${onlyStatic}) ở Chi quái`,
        ruleDescription:
          'Ngũ hào biến: lấy Hào từ của hào tĩnh duy nhất còn lại ở Chi quái làm điểm chỉ trọng tâm.',
        focusItems: [
          makeLineFocus(changedHexagram, 'chi_quai', onlyStatic, 'chinh'),
        ],
        primaryLineTarget: {
          hexagramSource: 'chi_quai',
          linePosition: onlyStatic,
        },
      };
    }

    case 6: {
      if (primaryHexagram.number === 1 && primaryHexagram.yongText) {
        return {
          movingCount,
          movingPositions,
          staticPositions,
          ruleTitle: 'Quy tắc 6 hào động — Ngoại lệ Quẻ Thuần Càn (Dụng Cửu)',
          ruleDescription:
            'Lục hào toàn biến tại quẻ Càn: đọc lời Dụng Cửu để thấy đạo chuyển hóa cương kiện thành nhu hòa.',
          focusItems: [
            {
              role: 'chinh',
              hexagramSource: 'ban_quai',
              hexagramNumber: primaryHexagram.number,
              hexagramName: primaryHexagram.name,
              targetType: 'dung_cuu',
              label: 'Dụng Cửu — Quẻ Thuần Càn',
              original: primaryHexagram.yongText.original,
              translation: primaryHexagram.yongText.translation,
              meaning: primaryHexagram.yongText.meaning,
            },
          ],
          primaryLineTarget: null,
        };
      }

      if (primaryHexagram.number === 2 && primaryHexagram.yongText) {
        return {
          movingCount,
          movingPositions,
          staticPositions,
          ruleTitle: 'Quy tắc 6 hào động — Ngoại lệ Quẻ Thuần Khôn (Dụng Lục)',
          ruleDescription:
            'Lục hào toàn biến tại quẻ Khôn: đọc lời Dụng Lục để thấy đạo giữ nhu thuận bền vững dài lâu.',
          focusItems: [
            {
              role: 'chinh',
              hexagramSource: 'ban_quai',
              hexagramNumber: primaryHexagram.number,
              hexagramName: primaryHexagram.name,
              targetType: 'dung_luc',
              label: 'Dụng Lục — Quẻ Thuần Khôn',
              original: primaryHexagram.yongText.original,
              translation: primaryHexagram.yongText.translation,
              meaning: primaryHexagram.yongText.meaning,
            },
          ],
          primaryLineTarget: null,
        };
      }

      if (!changedHexagram) {
        throw new Error('Thiếu Chi quái khi có 6 hào động.');
      }
      return {
        movingCount,
        movingPositions,
        staticPositions,
        ruleTitle: 'Quy tắc 6 hào động — Lục hào toàn biến (Chi quái)',
        ruleDescription:
          'Lục hào đều động (ngoài Càn và Khôn): cục diện đã chuyển hóa hoàn toàn, lấy Thoán từ của Chi quái làm trọng tâm.',
        focusItems: [makeThoanFocus(changedHexagram, 'chi_quai', 'chinh')],
        primaryLineTarget: null,
      };
    }
  }
}
