import type {
  AdjacentRelation,
  HexagramData,
  LinePosition,
  TrinhDiResult,
} from './types';

export function getPartnerPosition(position: LinePosition): LinePosition {
  const map: Record<LinePosition, LinePosition> = {
    1: 4,
    2: 5,
    3: 6,
    4: 1,
    5: 2,
    6: 3,
  };
  return map[position];
}

function analyzeBelowNeighbor(
  isYang: boolean,
  belowPosition: LinePosition,
  belowIsYang: boolean
): AdjacentRelation {
  if (!isYang && belowIsYang) {
    return {
      direction: 'below',
      neighborPosition: belowPosition,
      neighborIsYang: belowIsYang,
      relationType: 'Thừa cương (Âm cưỡi trên Dương)',
      classicalTerm: 'Thừa cương (乘剛)',
      isFavorable: 'can_trong',
      explanation: `Hào Âm ở trên Hào ${belowPosition} Dương là thế "Thừa cương": sức mềm đứng trên lực mạnh dễ sinh bất thuận, khó chế ngự nếu thiếu khiêm nhường và uy tín thực chất.`,
    };
  }

  if (isYang && !belowIsYang) {
    return {
      direction: 'below',
      neighborPosition: belowPosition,
      neighborIsYang: belowIsYang,
      relationType: 'Cương thừa nhu (Dương ở trên Âm)',
      classicalTerm: 'Cương thừa nhu (剛乘柔)',
      isFavorable: 'thuan',
      explanation: `Hào Dương đứng trên Hào ${belowPosition} Âm, hai cực bổ trợ nhau: thuận lẽ dẫn dắt, nâng đỡ người dưới và có sự tương tỷ hòa hợp.`,
    };
  }

  if (isYang && belowIsYang) {
    return {
      direction: 'below',
      neighborPosition: belowPosition,
      neighborIsYang: belowIsYang,
      relationType: 'Cương kề cương (Bất tỷ)',
      classicalTerm: 'Cương cư cương thượng',
      isFavorable: 'trung_tinh',
      explanation: `Cả hai hào đều Dương kề nhau với Hào ${belowPosition}: lực mạnh nhưng dễ va chạm cái tôi nếu không biết nhường nhịn và phân định rõ ranh giới.`,
    };
  }

  return {
    direction: 'below',
    neighborPosition: belowPosition,
    neighborIsYang: belowIsYang,
    relationType: 'Nhu kề nhu (Đồng tính)',
    classicalTerm: 'Nhu cư nhu thượng',
    isFavorable: 'trung_tinh',
    explanation: `Cả hai hào đều Âm kề nhau với Hào ${belowPosition}: ôn hòa ít xung đột, nhưng dễ thiếu điểm tựa cứng cáp khi cần quyết đoán.`,
  };
}

function analyzeAboveNeighbor(
  isYang: boolean,
  abovePosition: LinePosition,
  aboveIsYang: boolean
): AdjacentRelation {
  if (!isYang && aboveIsYang) {
    return {
      direction: 'above',
      neighborPosition: abovePosition,
      neighborIsYang: aboveIsYang,
      relationType: 'Thừa dương (Âm nâng đỡ Dương)',
      classicalTerm: 'Nhu thừa cương (承陽)',
      isFavorable: 'thuan',
      explanation: `Hào Âm phụng sự, nâng đỡ Hào ${abovePosition} Dương phía trên là thế "Thừa dương": rất thuận lẽ tự nhiên, dễ nhận được sự tin cậy và che chở.`,
    };
  }

  if (isYang && !aboveIsYang) {
    return {
      direction: 'above',
      neighborPosition: abovePosition,
      neighborIsYang: aboveIsYang,
      relationType: 'Cương thừa nhu (Dương phò tá Âm)',
      classicalTerm: 'Cương thừa nhu (剛承柔)',
      isFavorable: 'trung_tinh',
      explanation: `Hào Dương ở dưới phò tá Hào ${abovePosition} Âm phía trên: có thực lực gánh vác, nhưng cần giữ lễ độ khiêm cung để không gây cảm giác lấn át.`,
    };
  }

  if (isYang && aboveIsYang) {
    return {
      direction: 'above',
      neighborPosition: abovePosition,
      neighborIsYang: aboveIsYang,
      relationType: 'Cương áp cương (Bất tỷ)',
      classicalTerm: 'Cương thừa cương',
      isFavorable: 'can_trong',
      explanation: `Hào Dương kề ngay dưới Hào ${abovePosition} Dương: dễ nảy sinh cạnh tranh ý chí hoặc xung khắc phương pháp với cấp trên/người đi trước.`,
    };
  }

  return {
    direction: 'above',
    neighborPosition: abovePosition,
    neighborIsYang: aboveIsYang,
    relationType: 'Nhu kề nhu (Đồng tính)',
    classicalTerm: 'Nhu thừa nhu',
    isFavorable: 'trung_tinh',
    explanation: `Hào Âm nằm dưới Hào ${abovePosition} Âm: hai bên mềm mỏng tương đồng, cần chủ động trao đổi rõ ràng để tránh sự chần chừ thiếu quyết tâm.`,
  };
}

function buildReflectionQuestions(params: {
  hexagramName: string;
  theme: string;
  linePosition: LinePosition;
  isYang: boolean;
  isProper: boolean;
  isCentral: boolean;
  hasResonance: boolean;
  partnerPosition: LinePosition;
  below: AdjacentRelation | null;
  above: AdjacentRelation | null;
}): [string, string, string] {
  const {
    hexagramName,
    theme,
    linePosition,
    isYang,
    isProper,
    isCentral,
    hasResonance,
    partnerPosition,
    below,
    above,
  } = params;

  // Câu hỏi 1: Từ Đương vị + Đắc trung
  let q1: string;
  if (isCentral && isProper) {
    q1 = `Bạn đang ở vị thế vừa "Đắc trung" vừa "Đương vị" (Hào ${linePosition}) trong bối cảnh ${hexagramName}: làm sao để giữ vững sự công tâm, không tự mãn mà phát huy trọn vẹn vai trò trụ cột theo tinh thần "${theme.toLowerCase()}"?`;
  } else if (isCentral && !isProper) {
    q1 = `Dù vị thế hiện tại chưa hoàn toàn đúng sở trường (Bất đương vị) nhưng lại "Đắc trung" (Hào ${linePosition}): bạn cần điều chỉnh thái độ ${
      isYang ? 'tiết chế bớt sự cứng rắn' : 'tăng thêm sự quyết đoán'
    } ra sao để giữ trọn đạo trung dung?`;
  } else if (!isCentral && isProper) {
    q1 = `Bạn đang đứng đúng vai trò của mình (Đương vị tại Hào ${linePosition}) nhưng không ở trục trung tâm (Phi trung): bạn có đang quá cố chấp vào khuôn phép mà thiếu đi sự linh hoạt cần thiết của thời thế ${hexagramName} không?`;
  } else {
    q1 = `Trạng thái "Bất đương vị" và "Phi trung" tại Hào ${linePosition} nhắc bạn đề phòng thái quá hoặc bất cập: trong tình huống hiện tại, bạn có đang đảm nhận việc vượt ngoài năng lực/thẩm quyền hay hành xử ${
      isYang ? 'nóng vội quá mức' : 'chần chừ thiếu dứt khoát'
    } không?`;
  }

  // Câu hỏi 2: Từ Tương ứng
  let q2: string;
  if (hasResonance) {
    q2 = `Hào ${linePosition} "Có ứng" với Hào ${partnerPosition} (Âm Dương giao cảm): ai là đối tác, người đồng hành hoặc cấp trên/cấp dưới có thể bổ khuyết cho bạn lúc này, và bạn đã chủ động mở lòng trao đổi chân thành với họ chưa?`;
  } else {
    q2 = `Hào ${linePosition} rơi vào thế "Vô ứng" với Hào ${partnerPosition} (đồng cực ít trợ lực từ xa): nếu không thể trông chờ sự ủng hộ sẵn có từ bên ngoài, bạn cần củng cố nội lực tự thân và nguyên tắc độc lập nào để đứng vững?`;
  }

  // Câu hỏi 3: Từ Thừa / Thừa / Tỷ (Quan hệ liền kề)
  let q3: string;
  if (below?.isFavorable === 'can_trong') {
    q3 = `Thế "${below.classicalTerm}" cảnh báo sự bất thuận với nhân tố ngay bên dưới (Hào ${below.neighborPosition}): bạn cần lắng nghe, nhún nhường hay minh bạch điều gì để thu phục sự đồng thuận thay vì áp đặt?`;
  } else if (above?.isFavorable === 'can_trong') {
    q3 = `Thế "${above.classicalTerm}" cho thấy nguy cơ va chạm trực tiếp với lực lượng ngay phía trên (Hào ${above.neighborPosition}): bạn nên chọn cách góp ý ôn hòa, giữ ranh giới hay tạm lùi một bước để tránh đối đầu vô ích?`;
  } else if (above?.isFavorable === 'thuan') {
    q3 = `Quan hệ "${above.classicalTerm}" rất thuận lợi cho việc nâng đỡ và phối hợp với Hào ${above.neighborPosition} phía trên: bạn có thể chủ động hỗ trợ điểm gì thiết thực mà vẫn giữ được sự chính trực cá nhân?`;
  } else if (below?.isFavorable === 'thuan') {
    q3 = `Quan hệ "${below.classicalTerm}" cho thấy bạn đang ở thế dẫn dắt Hào ${below.neighborPosition} phía dưới: bạn đang dùng vị thế của mình để nâng đỡ tập thể hay vô tình chỉ nhìn vào lợi ích riêng?`;
  } else {
    q3 = `Xét các mối quan hệ kề cận xung quanh Hào ${linePosition} trong quẻ ${hexagramName}: giữa những người cùng quan điểm hoặc cùng tính cách dễ thiếu sự phản biện, bạn cần tìm thêm góc nhìn trái chiều nào để quyết định sáng suốt hơn?`;
  }

  return [q1, q2, q3];
}

/**
 * Tầng 3: Trình Di — "Giảng nghĩa & Soi chiếu quan hệ" (Y Xuyên Dịch truyện).
 */
export function analyzeTrinhDi(
  hexagram: HexagramData,
  hexagramSource: 'ban_quai' | 'chi_quai',
  linePosition: LinePosition,
  fallbackToRulingLine = false
): TrinhDiResult {
  const isYang = hexagram.binary[linePosition - 1] === '1';
  const lineData = hexagram.lines[linePosition - 1];

  // 1. Đương vị (Chính vị): Dương ở lẻ (1,3,5), Âm ở chẵn (2,4,6)
  const isOddPos = linePosition % 2 === 1;
  const isProper = (isYang && isOddPos) || (!isYang && !isOddPos);
  const duongViLabel = isProper ? 'Đương vị' : 'Bất đương vị';
  const duongViExplanation = isProper
    ? isYang
      ? `Hào Dương đứng ở vị trí lẻ (Hào ${linePosition} — Dương vị): đúng vai trò, hợp lẽ tự nhiên, có cơ sở chính danh để hành động.`
      : `Hào Âm đứng ở vị trí chẵn (Hào ${linePosition} — Âm vị): đứng đúng vai trò, hợp với đức nhu thuận và chuẩn mực.`
    : isYang
      ? `Hào Dương đứng ở vị trí chẵn (Hào ${linePosition} — Âm vị): cương cư nhu vị, cần cẩn trọng tiết chế sự nóng vội để tránh quá đà.`
      : `Hào Âm đứng ở vị trí lẻ (Hào ${linePosition} — Dương vị): nhu cư cương vị, cần cẩn trọng sức lực dễ bất cập, chớ hành động vượt quá thực lực.`;

  // 2. Đắc trung: vị trí 2 (trung nội) hoặc 5 (trung ngoại)
  const isCentral = linePosition === 2 || linePosition === 5;
  const dacTrungLabel =
    linePosition === 2
      ? 'Đắc trung (Trung nội)'
      : linePosition === 5
        ? 'Đắc trung (Trung ngoại)'
        : 'Phi trung';
  const dacTrungExplanation =
    linePosition === 2
      ? 'Hào ở vị trí 2 (giữa Nội quái): giữ được đạo trung dung trong nội tâm và nền tảng, rất quý trong Nghĩa lý học.'
      : linePosition === 5
        ? 'Hào ở vị trí 5 (giữa Ngoại quái): giữ đạo trung dung ở vị thế điều hành, quân bình giữa thái quá và bất cập.'
        : `Hào ở vị trí ${linePosition} (không nằm giữa Nội hay Ngoại quái): cần chủ động tự điều chỉnh thái độ để giữ sự chừng mực, không nghiêng lệch.`;

  // 3. Tương ứng: cặp (1-4), (2-5), (3-6)
  const partnerPosition = getPartnerPosition(linePosition);
  const partnerIsYang = hexagram.binary[partnerPosition - 1] === '1';
  const hasResonance = isYang !== partnerIsYang;
  const tuongUngLabel = hasResonance
    ? 'Có ứng (Tương ứng)'
    : 'Vô ứng (Địch ứng)';
  const tuongUngExplanation = hasResonance
    ? `Hào ${linePosition} (${isYang ? 'Dương' : 'Âm'}) và Hào ${partnerPosition} (${
        partnerIsYang ? 'Dương' : 'Âm'
      }) khác cực nhau ➔ Có sự đồng cảm, hưởng ứng và hỗ trợ từ bên ngoài, cấp trên hoặc đối tác.`
    : `Hào ${linePosition} (${isYang ? 'Dương' : 'Âm'}) và Hào ${partnerPosition} (${
        partnerIsYang ? 'Dương' : 'Âm'
      }) cùng cực nhau ➔ Thiếu sự ứng hợp từ xa, cần chủ động tự lực và giữ vững nội lực cá nhân.`;

  // 4. Thừa (乘) / Thừa (承) / Tỷ (比) — Quan hệ liền kề
  const belowPos =
    linePosition > 1 ? ((linePosition - 1) as LinePosition) : null;
  const abovePos =
    linePosition < 6 ? ((linePosition + 1) as LinePosition) : null;

  const below = belowPos
    ? analyzeBelowNeighbor(
        isYang,
        belowPos,
        hexagram.binary[belowPos - 1] === '1'
      )
    : null;

  const above = abovePos
    ? analyzeAboveNeighbor(
        isYang,
        abovePos,
        hexagram.binary[abovePos - 1] === '1'
      )
    : null;

  const tyParts: string[] = [];
  if (below) {
    tyParts.push(
      below.neighborIsYang !== isYang
        ? `Hào dưới (${below.neighborPosition}) khác cực ➔ có sự thân tỷ (Âm Dương giao hòa).`
        : `Hào dưới (${below.neighborPosition}) cùng cực ➔ bất tỷ (dễ xa cách hoặc va chạm).`
    );
  } else {
    tyParts.push('Hào 1 ở vị trí khởi đầu đáy quẻ nên không có hào dưới.');
  }
  if (above) {
    tyParts.push(
      above.neighborIsYang !== isYang
        ? `Hào trên (${above.neighborPosition}) khác cực ➔ có sự thân tỷ (dễ gắn kết phối hợp).`
        : `Hào trên (${above.neighborPosition}) cùng cực ➔ bất tỷ (cần cẩn trọng khi phối hợp).`
    );
  } else {
    tyParts.push('Hào 6 ở vị trí cùng cực đỉnh quẻ nên không có hào trên.');
  }

  // Tổng hợp đánh giá theo Y Xuyên Dịch truyện
  const strengths: string[] = [];
  const cautions: string[] = [];

  if (isCentral) strengths.push('Đắc trung');
  if (isProper) strengths.push('Đương vị');
  if (hasResonance) strengths.push('Có ứng');
  if (above?.isFavorable === 'thuan') strengths.push(above.classicalTerm);
  if (below?.isFavorable === 'thuan') strengths.push(below.classicalTerm);

  if (!isProper) cautions.push('Bất đương vị');
  if (!hasResonance) cautions.push('Vô ứng');
  if (below?.isFavorable === 'can_trong') cautions.push(below.classicalTerm);
  if (above?.isFavorable === 'can_trong') cautions.push(above.classicalTerm);

  const overallAssessment =
    strengths.length >= cautions.length
      ? `Vị thế Hào ${linePosition} (${lineData.label}) nhìn chung có nền tảng thuận lợi (${
          strengths.join(', ') || 'ổn định'
        })${
          cautions.length > 0
            ? `; tuy nhiên vẫn cần lưu tâm yếu tố ${cautions.join(', ')} để hành xử trọn vẹn.`
            : ', rất thuận lợi để phát huy chính đạo.'
        }`
      : `Vị thế Hào ${linePosition} (${lineData.label}) đòi hỏi sự thận trọng cao do gặp ${cautions.join(
          ', '
        )}${
          strengths.length > 0
            ? `; hãy lấy điểm tựa từ ${strengths.join(', ')} để giữ thế cân bằng.`
            : '; nên lấy khiêm cung, tự tỉnh và chờ thời làm thượng sách.'
        }`;

  const reflectionQuestions = buildReflectionQuestions({
    hexagramName: hexagram.name,
    theme: hexagram.vuongBat.theme,
    linePosition,
    isYang,
    isProper,
    isCentral,
    hasResonance,
    partnerPosition,
    below,
    above,
  });

  return {
    analyzedHexagramSource: hexagramSource,
    analyzedHexagramNumber: hexagram.number,
    analyzedHexagramName: hexagram.name,
    linePosition,
    lineLabel: lineData.label,
    isYang,
    fallbackToRulingLine,
    duongVi: {
      isProper,
      label: duongViLabel,
      explanation: duongViExplanation,
    },
    dacTrung: {
      isCentral,
      label: dacTrungLabel,
      explanation: dacTrungExplanation,
    },
    tuongUng: {
      partnerPosition,
      partnerIsYang,
      hasResonance,
      label: tuongUngLabel,
      explanation: tuongUngExplanation,
    },
    lienKe: {
      below,
      above,
      tySummary: tyParts.join(' '),
    },
    overallAssessment,
    reflectionQuestions,
  };
}
