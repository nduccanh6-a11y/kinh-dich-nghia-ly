import { TRIGRAMS } from '../data';
import { getLineKindInfo } from './casting';
import type { FullReading } from './types';

export function exportReadingToMarkdown(params: {
  question: string;
  createdAt?: string;
  reading: FullReading;
  note?: string;
}): string {
  const { question, createdAt, reading, note } = params;
  const {
    lines,
    primaryHexagram,
    changedHexagram,
    mutualHexagram,
    chuHy,
    vuongBat,
    trinhDi,
  } = reading;

  const dateText = createdAt
    ? new Date(createdAt).toLocaleString('vi-VN')
    : new Date().toLocaleString('vi-VN');

  const upperP = TRIGRAMS[primaryHexagram.upperTrigram];
  const lowerP = TRIGRAMS[primaryHexagram.lowerTrigram];

  const md: string[] = [];
  md.push('# LUẬN QUẺ KINH DỊCH NGHĨA LÝ HỌC');
  md.push('');
  md.push(`- **Thời điểm lập quẻ:** ${dateText}`);
  md.push(
    `- **Câu hỏi tự vấn:** ${question.trim() || '(Không ghi câu hỏi cụ thể)'}`
  );
  md.push(
    `- **Bản quái:** Quẻ số ${primaryHexagram.number} — **${primaryHexagram.name}** (${primaryHexagram.hanzi} ${primaryHexagram.unicode}) · Thượng ${upperP.name} (${upperP.nature}) / Hạ ${lowerP.name} (${lowerP.nature})`
  );

  if (changedHexagram) {
    const upperC = TRIGRAMS[changedHexagram.upperTrigram];
    const lowerC = TRIGRAMS[changedHexagram.lowerTrigram];
    md.push(
      `- **Chi quái (Quẻ biến):** Quẻ số ${changedHexagram.number} — **${changedHexagram.name}** (${changedHexagram.hanzi} ${changedHexagram.unicode}) · Thượng ${upperC.name} (${upperC.nature}) / Hạ ${lowerC.name} (${lowerC.nature})`
    );
  } else {
    md.push('- **Chi quái:** Không có (Quẻ tĩnh, 0 hào động)');
  }

  md.push(
    `- **Hỗ quái (Tham khảo phụ):** Quẻ số ${mutualHexagram.number} — **${mutualHexagram.name}** (${mutualHexagram.hanzi} ${mutualHexagram.unicode})`
  );
  md.push('');

  md.push('## Kết quả gieo 3 đồng xu (Từ Hào 6 trên cùng xuống Hào 1)');
  md.push('');
  md.push('| Vị trí | Kết quả 3 đồng xu | Tổng | Loại hào | Trạng thái |');
  md.push('| :---: | :---: | :---: | :--- | :--- |');
  [...lines]
    .sort((a, b) => b.position - a.position)
    .forEach((line) => {
      const info = getLineKindInfo(line.kind);
      const coinText = line.coins
        .map((c) => (c === 3 ? 'Dương(3)' : 'Âm(2)'))
        .join(' + ');
      md.push(
        `| Hào ${line.position} | ${coinText} | **${line.sum}** | ${info.name} (${info.symbol}) | ${info.shortDesc} |`
      );
    });
  md.push('');

  md.push('---');
  md.push('');
  md.push('## TẦNG 1: CHU HY — "CHỈ ĐIỂM" (Khảo biến chiêm)');
  md.push('');
  md.push(`- **Quy tắc áp dụng:** ${chuHy.ruleTitle}`);
  md.push(`- **Nguyên tắc:** ${chuHy.ruleDescription}`);
  md.push('');
  chuHy.focusItems.forEach((item) => {
    const roleTag = item.role === 'chinh' ? 'TRỌNG TÂM (CHÍNH)' : 'BỔ TRỢ (PHỤ)';
    md.push(`### [${roleTag}] ${item.label}`);
    md.push(`> **Kinh văn:** *${item.original}*`);
    md.push('');
    md.push(`- **Dịch nghĩa:** ${item.translation}`);
    md.push(`- **Nghĩa lý:** ${item.meaning}`);
    md.push('');
  });

  md.push('---');
  md.push('');
  md.push('## TẦNG 2: VƯƠNG BẬT — "ĐỊNH KHUNG" (Nguyên tắc Chủ hào)');
  md.push('');
  md.push(
    `- **Chủ hào Bản quái:** Hào ${vuongBat.primaryRulingLine} (${vuongBat.rulingLineData.label})`
  );
  md.push(`- **Tinh thần cốt lõi:** ${vuongBat.theme}`);
  md.push(`- **Lý do định Chủ hào:** ${vuongBat.rationale}`);
  md.push(`- **Đại Tượng truyện:** *${vuongBat.daiTuong.original}* — ${vuongBat.daiTuong.meaning}`);
  md.push('');
  md.push(`### Đối chiếu Tầng 1 (Chu Hy) & Tầng 2 (Vương Bật)`);
  md.push(`- **Nhận định:** ${vuongBat.comparison.headline}`);
  md.push(`- **Giải thích:** ${vuongBat.comparison.guidance}`);
  if (vuongBat.comparison.highlightBoxText) {
    md.push('');
    md.push(`> **Lưu ý Nghĩa lý học:** ${vuongBat.comparison.highlightBoxText}`);
  }
  md.push('');

  md.push('---');
  md.push('');
  md.push('## TẦNG 3: TRÌNH DI — "GIẢNG NGHĨA & SOI CHIẾU QUAN HỆ"');
  md.push('');
  md.push(
    `- **Hào đang soi chiếu:** Hào ${trinhDi.linePosition} (${trinhDi.lineLabel} · ${
      trinhDi.isYang ? 'Dương' : 'Âm'
    }) trong **${trinhDi.analyzedHexagramName}** (${
      trinhDi.analyzedHexagramSource === 'ban_quai' ? 'Bản quái' : 'Chi quái'
    })`
  );
  md.push(`- **1. Đương vị:** **${trinhDi.duongVi.label}** — ${trinhDi.duongVi.explanation}`);
  md.push(`- **2. Đắc trung:** **${trinhDi.dacTrung.label}** — ${trinhDi.dacTrung.explanation}`);
  md.push(`- **3. Tương ứng:** **${trinhDi.tuongUng.label}** — ${trinhDi.tuongUng.explanation}`);
  md.push(
    `- **4. Quan hệ liền kề (Thừa / Thừa / Tỷ):**`
  );
  if (trinhDi.lienKe.above) {
    md.push(
      `  - *Với hào trên (Hào ${trinhDi.lienKe.above.neighborPosition}):* **${trinhDi.lienKe.above.relationType}** — ${trinhDi.lienKe.above.explanation}`
    );
  }
  if (trinhDi.lienKe.below) {
    md.push(
      `  - *Với hào dưới (Hào ${trinhDi.lienKe.below.neighborPosition}):* **${trinhDi.lienKe.below.relationType}** — ${trinhDi.lienKe.below.explanation}`
    );
  }
  md.push(`  - *Tổng quan Tỷ:* ${trinhDi.lienKe.tySummary}`);
  md.push('');
  md.push(`**Tổng kết vị thế:** ${trinhDi.overallAssessment}`);
  md.push('');
  md.push('### 3 Câu hỏi tự vấn đạo lý');
  trinhDi.reflectionQuestions.forEach((q, idx) => {
    md.push(`${idx + 1}. ${q}`);
  });
  md.push('');

  if (note && note.trim()) {
    md.push('---');
    md.push('');
    md.push('## Ghi chú chiêm nghiệm cá nhân');
    md.push('');
    md.push(note.trim());
    md.push('');
  }

  return md.join('\n');
}
