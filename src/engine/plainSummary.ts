import { TRIGRAMS } from '../data';
import type { FullReading, TrinhDiResult } from './types';

export interface PlainStanceCard {
  label: string;
  verdict: string;
  tone: 'positive' | 'caution' | 'neutral';
  detail: string;
}

export interface PlainSummary {
  situationTitle: string;
  situationDesc: string;
  keyActionTitle: string;
  keyActionDesc: string;
  secondaryActionDesc: string | null;
  trajectoryTitle: string;
  trajectoryDesc: string;
  bigPictureReminder: string;
  stanceCards: [PlainStanceCard, PlainStanceCard, PlainStanceCard, PlainStanceCard];
}

export function buildStanceCards(
  trinhDi: TrinhDiResult
): [PlainStanceCard, PlainStanceCard, PlainStanceCard, PlainStanceCard] {
  const roleCard: PlainStanceCard = trinhDi.duongVi.isProper
    ? {
        label: 'Vai trò & vị thế',
        verdict: 'Đứng đúng chỗ',
        tone: 'positive',
        detail:
          'Vị thế hiện tại hợp với tính chất của bạn — có nền tảng chính đáng để hành động.',
      }
    : {
        label: 'Vai trò & vị thế',
        verdict: 'Chưa thật thuận vị',
        tone: 'caution',
        detail: trinhDi.isYang
          ? 'Dễ hành động hơi mạnh tay hoặc vượt quá thẩm quyền — nên tiết chế lại.'
          : 'Sức lực hoặc thẩm quyền còn hạn chế — chớ vội ôm đồm việc quá sức.',
      };

  const balanceCard: PlainStanceCard = trinhDi.dacTrung.isCentral
    ? {
        label: 'Độ cân bằng',
        verdict: 'Rất cân bằng (Đắc trung)',
        tone: 'positive',
        detail:
          'Bạn đang ở vị trí trung tâm, thuận lợi để giữ sự tỉnh táo, không thái quá cũng không rụt rè.',
      }
    : {
        label: 'Độ cân bằng',
        verdict: 'Cần tự điều chỉnh',
        tone: 'neutral',
        detail:
          'Không nằm ở trục trung tâm nên cần tự nhắc mình giữ chừng mực, tránh cực đoan.',
      };

  const supportCard: PlainStanceCard = trinhDi.tuongUng.hasResonance
    ? {
        label: 'Sự hỗ trợ bên ngoài',
        verdict: 'Có người đồng hành',
        tone: 'positive',
        detail: `Có sự hưởng ứng tốt từ phía đối diện (Hào ${trinhDi.tuongUng.partnerPosition}) — nên mở lòng trao đổi và hợp tác.`,
      }
    : {
        label: 'Sự hỗ trợ bên ngoài',
        verdict: 'Cần chủ động tự lực',
        tone: 'neutral',
        detail:
          'Ít sự hỗ trợ sẵn có từ bên ngoài — hãy dựa vào nội lực và sự chuẩn bị kỹ của chính mình.',
      };

  const { below, above } = trinhDi.lienKe;
  let neighborCard: PlainStanceCard;
  if (below?.isFavorable === 'can_trong' || above?.isFavorable === 'can_trong') {
    neighborCard = {
      label: 'Môi trường sát cạnh',
      verdict: 'Dễ va chạm — cần khéo léo',
      tone: 'caution',
      detail:
        below?.isFavorable === 'can_trong'
          ? 'Có lực mạnh ngay bên dưới — nên lắng nghe, tôn trọng thay vì áp đặt.'
          : 'Dễ xung đột ý chí với người/lực lượng ngay phía trên — tránh đối đầu trực diện.',
    };
  } else if (below?.isFavorable === 'thuan' || above?.isFavorable === 'thuan') {
    neighborCard = {
      label: 'Môi trường sát cạnh',
      verdict: 'Thuận hòa để phối hợp',
      tone: 'positive',
      detail:
        above?.isFavorable === 'thuan'
          ? 'Dễ nhận được sự tin cậy khi bạn chủ động hỗ trợ, phối hợp với người phía trên.'
          : 'Thuận lợi để dẫn dắt, nâng đỡ những người xung quanh một cách êm thấm.',
    };
  } else {
    neighborCard = {
      label: 'Môi trường sát cạnh',
      verdict: 'Ôn hòa, ít xung đột',
      tone: 'neutral',
      detail:
        'Những người kề cận có xu hướng giống bạn — yên ổn nhưng nên tìm thêm góc nhìn phản biện.',
    };
  }

  return [roleCard, balanceCard, supportCard, neighborCard];
}

export function buildPlainSummary(reading: FullReading): PlainSummary {
  const { primaryHexagram, changedHexagram, chuHy, vuongBat, trinhDi } = reading;
  const primaryFocus = chuHy.focusItems[0];
  const secondaryFocus = chuHy.focusItems[1] ?? null;

  const situationTitle = `Bối cảnh hiện tại: ${primaryHexagram.name}`;
  const situationDesc = `${vuongBat.theme}. ${primaryHexagram.thoanTu.meaning}`;

  const keyActionTitle =
    primaryFocus.targetType === 'hao_tu'
      ? `Điểm trọng tâm lúc này (Hào ${primaryFocus.linePosition} · ${
          primaryFocus.hexagramSource === 'ban_quai' ? 'hiện tại' : 'xu hướng mới'
        })`
      : primaryFocus.targetType === 'dung_cuu' ||
          primaryFocus.targetType === 'dung_luc'
        ? `Thông điệp chuyển hóa toàn diện (${primaryFocus.label})`
        : `Lời khuyên bao quát cho toàn tình thế`;

  const keyActionDesc = `${primaryFocus.meaning} (${primaryFocus.translation})`;
  const secondaryActionDesc = secondaryFocus
    ? `Ý bổ trợ cần lưu tâm thêm: ${secondaryFocus.meaning}`
    : null;

  const trajectoryTitle = changedHexagram
    ? `Đang chuyển hướng sang: ${changedHexagram.name}`
    : 'Tình thế ổn định (Quẻ tĩnh)';

  const trajectoryDesc = changedHexagram
    ? `Có ${chuHy.movingCount} điểm biến động khiến cục diện dịch chuyển dần từ tinh thần “${primaryHexagram.shortName}” sang “${changedHexagram.shortName}” (${changedHexagram.vuongBat.theme.toLowerCase()}).`
    : `Không có hào động nên hoàn cảnh chưa có bước ngoặt đột ngột. Điều tốt nhất lúc này là làm tròn tinh thần cốt lõi của quẻ ${primaryHexagram.name}.`;

  const bigPictureReminder =
    vuongBat.comparison.highlightBoxText
      ? `Lưu ý quan trọng: Chuyện đang diễn biến trước mắt chỉ là một phần; bạn vẫn cần bám theo quy luật lớn của cả giai đoạn này — “${vuongBat.theme}”.`
      : `Điểm thuận lợi là trọng tâm hiện tại hoàn toàn ăn khớp với quy luật chung của cả giai đoạn (“${vuongBat.theme}”).`;

  return {
    situationTitle,
    situationDesc,
    keyActionTitle,
    keyActionDesc,
    secondaryActionDesc,
    trajectoryTitle,
    trajectoryDesc,
    bigPictureReminder,
    stanceCards: buildStanceCards(trinhDi),
  };
}

export function buildAiPrompt(params: {
  question: string;
  reading: FullReading;
  note?: string;
}): string {
  const { question, reading, note } = params;
  const { primaryHexagram, changedHexagram, mutualHexagram, chuHy, vuongBat, trinhDi } =
    reading;

  const upperP = TRIGRAMS[primaryHexagram.upperTrigram];
  const lowerP = TRIGRAMS[primaryHexagram.lowerTrigram];

  const lines: string[] = [
    'Hãy đóng vai một người am hiểu sâu sắc Kinh Dịch theo trường phái Nghĩa lý học (Chu Hy – Vương Bật – Trình Di), nhưng giải thích lại cho người KHÔNG có nền tảng Kinh Dịch bằng tiếng Việt hiện đại, đời thường, thực tế, không mê tín dị đoan và không nói chung chung.',
    '',
    '=== 1. CÂU HỎI / HOÀN CẢNH CỦA TÔI ===',
    question.trim() || '(Tôi gieo quẻ để chiêm nghiệm tổng quan giai đoạn hiện tại)',
    '',
    '=== 2. KẾT QUẢ LẬP QUẺ (3 ĐỒNG XU) ===',
    `- Bản quái (Hiện tại): Quẻ #${primaryHexagram.number} ${primaryHexagram.name} (${upperP.nature} trên ${lowerP.nature})`,
    changedHexagram
      ? `- Chi quái (Xu hướng biến): Quẻ #${changedHexagram.number} ${changedHexagram.name} (có ${chuHy.movingCount} hào động tại vị trí: ${chuHy.movingPositions.join(', ')})`
      : '- Chi quái: Không có (Quẻ tĩnh, 0 hào động)',
    `- Hỗ quái (Tham khảo phụ): Quẻ #${mutualHexagram.number} ${mutualHexagram.name}`,
    '',
    '=== 3. DỮ LIỆU PHÂN TẦNG ĐÃ TÍNH SẴN ===',
    `[Tầng 1 — Chu Hy: ${chuHy.ruleTitle}]`,
    ...chuHy.focusItems.map(
      (item) =>
        `- (${item.role === 'chinh' ? 'Chính' : 'Phụ'}) ${item.label}: "${item.original}" — Dịch: ${item.translation} | Nghĩa lý: ${item.meaning}`
    ),
    '',
    `[Tầng 2 — Vương Bật: Chủ hào Hào ${vuongBat.primaryRulingLine} (${vuongBat.rulingLineData.label})]`,
    `- Chủ đề thời thế: ${vuongBat.theme}`,
    `- Đại Tượng: "${vuongBat.daiTuong.original}" — ${vuongBat.daiTuong.meaning}`,
    `- Đối chiếu Tầng 1 & Tầng 2: ${vuongBat.comparison.headline}. ${vuongBat.comparison.guidance}`,
    '',
    `[Tầng 3 — Trình Di: Vị thế Hào ${trinhDi.linePosition} (${trinhDi.lineLabel}) trong ${trinhDi.analyzedHexagramName}]`,
    `- Đương vị: ${trinhDi.duongVi.label}`,
    `- Đắc trung: ${trinhDi.dacTrung.label}`,
    `- Tương ứng (với Hào ${trinhDi.tuongUng.partnerPosition}): ${trinhDi.tuongUng.label}`,
    `- Quan hệ liền kề: ${[
      trinhDi.lienKe.above ? `Trên: ${trinhDi.lienKe.above.relationType}` : null,
      trinhDi.lienKe.below ? `Dưới: ${trinhDi.lienKe.below.relationType}` : null,
    ]
      .filter(Boolean)
      .join(' | ')}`,
  ];

  if (note && note.trim()) {
    lines.push('', '=== 4. SUY NGẪM / BỐI CẢNH BỔ SUNG CỦA TÔI ===', note.trim());
  }

  lines.push(
    '',
    '=== YÊU CẦU TRẢ LỜI ===',
    'Hãy tổng hợp 3 tầng trên thành lời tư vấn thật dễ hiểu, áp sát vào câu hỏi của tôi theo cấu trúc sau:',
    '1. Tóm tắt thẳng vào câu hỏi của tôi (3–4 câu tiếng Việt đời thường, tránh lạm dụng từ Hán-Việt).',
    '2. 3 việc cụ thể NÊN LÀM và 2 điều NÊN TRÁNH trong giai đoạn này.',
    '3. Giải thích ngắn gọn vì sao quẻ lại khuyên như vậy (nối kết lời kinh trọng tâm với thế đứng hiện tại của tôi).',
    '4. Gợi ý 1 hành động nhỏ thiết thực tôi có thể bắt đầu ngay trong tuần này.'
  );

  return lines.join('\n');
}
