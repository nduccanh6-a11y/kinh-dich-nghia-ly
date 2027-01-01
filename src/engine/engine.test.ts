import { describe, expect, it } from 'vitest';
import { HEXAGRAMS, TRIGRAMS, getHexagramByNumber } from '../data';
import {
  analyzeTrinhDi,
  buildAiPrompt,
  buildFullReading,
  buildPlainSummary,
  createCastLineFromSum,
  getMutualBinary,
  resolveHexagrams,
} from './index';
import type { CastLine, LinePosition, LineSum } from './types';

function makeLines(sums: [LineSum, LineSum, LineSum, LineSum, LineSum, LineSum]): CastLine[] {
  return sums.map((sum, idx) =>
    createCastLineFromSum((idx + 1) as LinePosition, sum)
  );
}

describe('Tính toàn vẹn cơ sở dữ liệu 64 quẻ', () => {
  it('có đủ 64 quẻ theo thứ tự Chu Văn Vương 1–64 và đủ 64 mã nhị phân 6-bit duy nhất', () => {
    expect(HEXAGRAMS).toHaveLength(64);
    const numbers = new Set(HEXAGRAMS.map((h) => h.number));
    const binaries = new Set(HEXAGRAMS.map((h) => h.binary));
    expect(numbers.size).toBe(64);
    expect(binaries.size).toBe(64);

    for (let i = 1; i <= 64; i++) {
      expect(numbers.has(i)).toBe(true);
    }
  });

  it('mỗi quẻ khớp chính xác Thượng quái, Hạ quái, nhãn Cửu/Lục của từng hào và có Dụng Cửu/Dụng Lục cho Càn/Khôn', () => {
    for (const h of HEXAGRAMS) {
      const expectedBinary =
        TRIGRAMS[h.lowerTrigram].binary + TRIGRAMS[h.upperTrigram].binary;
      expect(h.binary, `Quẻ #${h.number} ${h.name}`).toBe(expectedBinary);
      expect(h.lines).toHaveLength(6);

      h.lines.forEach((line, idx) => {
        expect(line.position).toBe(idx + 1);
        const isYang = h.binary[idx] === '1';
        if (isYang) {
          expect(
            line.label.includes('Cửu'),
            `Quẻ #${h.number} Hào ${idx + 1} là Dương nhưng nhãn là ${line.label}`
          ).toBe(true);
        } else {
          expect(
            line.label.includes('Lục'),
            `Quẻ #${h.number} Hào ${idx + 1} là Âm nhưng nhãn là ${line.label}`
          ).toBe(true);
        }
        expect(line.original.trim().length).toBeGreaterThan(2);
        expect(line.translation.trim().length).toBeGreaterThan(2);
        expect(line.meaning.trim().length).toBeGreaterThan(5);
      });
    }

    expect(getHexagramByNumber(1).yongText?.label).toBe('Dụng Cửu');
    expect(getHexagramByNumber(2).yongText?.label).toBe('Dụng Lục');
  });
});

describe('Cơ chế gieo 3 đồng xu, Bản quái, Chi quái và Hỗ quái', () => {
  it('quy đổi chính xác tổng 6, 7, 8, 9 thành Lão Âm, Thiếu Dương, Thiếu Âm, Lão Dương', () => {
    const l6 = createCastLineFromSum(1, 6);
    expect(l6.kind).toBe('lao_am');
    expect(l6.isYang).toBe(false);
    expect(l6.isMoving).toBe(true);
    expect(l6.changedIsYang).toBe(true);

    const l7 = createCastLineFromSum(2, 7);
    expect(l7.kind).toBe('thieu_duong');
    expect(l7.isYang).toBe(true);
    expect(l7.isMoving).toBe(false);
    expect(l7.changedIsYang).toBe(true);

    const l8 = createCastLineFromSum(3, 8);
    expect(l8.kind).toBe('thieu_am');
    expect(l8.isYang).toBe(false);
    expect(l8.isMoving).toBe(false);
    expect(l8.changedIsYang).toBe(false);

    const l9 = createCastLineFromSum(4, 9);
    expect(l9.kind).toBe('lao_duong');
    expect(l9.isYang).toBe(true);
    expect(l9.isMoving).toBe(true);
    expect(l9.changedIsYang).toBe(false);
  });

  it('tính chính xác Hỗ quái (hào 2-3-4 làm nội, 3-4-5 làm ngoại)', () => {
    // Thủy Lôi Truân (#3): 100010 -> Hỗ quái là 000001 (Sơn Địa Bác #23)
    expect(getMutualBinary('100010')).toBe('000001');
    const resolved = resolveHexagrams(makeLines([7, 8, 8, 8, 7, 8]));
    expect(resolved.primaryHexagram.number).toBe(3);
    expect(resolved.mutualHexagram.number).toBe(23);
    expect(resolved.changedHexagram).toBeNull();
  });
});

describe('Tầng 1: 7 Quy tắc Khảo biến chiêm của Chu Hy', () => {
  it('0 hào động: đọc Thoán từ Bản quái', () => {
    const reading = buildFullReading(makeLines([7, 7, 7, 8, 8, 8])); // Địa Thiên Thái (#11)
    expect(reading.primaryHexagram.number).toBe(11);
    expect(reading.chuHy.movingCount).toBe(0);
    expect(reading.chuHy.focusItems).toHaveLength(1);
    expect(reading.chuHy.focusItems[0].targetType).toBe('thoan_tu');
    expect(reading.chuHy.focusItems[0].hexagramSource).toBe('ban_quai');
  });

  it('1 hào động: đọc Hào từ của hào động đó ở Bản quái', () => {
    const reading = buildFullReading(makeLines([9, 7, 7, 7, 7, 7])); // Càn động hào 1 -> Cấu (#44)
    expect(reading.primaryHexagram.number).toBe(1);
    expect(reading.changedHexagram?.number).toBe(44);
    expect(reading.chuHy.movingCount).toBe(1);
    expect(reading.chuHy.focusItems[0].targetType).toBe('hao_tu');
    expect(reading.chuHy.focusItems[0].hexagramSource).toBe('ban_quai');
    expect(reading.chuHy.focusItems[0].linePosition).toBe(1);
  });

  it('2 hào động: đọc cả 2 Hào từ ở Bản quái, lấy hào TRÊN làm chính', () => {
    const reading = buildFullReading(makeLines([9, 7, 7, 7, 9, 7])); // Càn động hào 1 và 5
    expect(reading.chuHy.movingCount).toBe(2);
    expect(reading.chuHy.focusItems).toHaveLength(2);
    expect(reading.chuHy.focusItems[0].role).toBe('chinh');
    expect(reading.chuHy.focusItems[0].linePosition).toBe(5);
    expect(reading.chuHy.focusItems[0].hexagramSource).toBe('ban_quai');
    expect(reading.chuHy.focusItems[1].role).toBe('phu');
    expect(reading.chuHy.focusItems[1].linePosition).toBe(1);
  });

  it('3 hào động: đọc Thoán từ Bản quái (chính) và Chi quái (phụ)', () => {
    const reading = buildFullReading(makeLines([9, 9, 9, 7, 7, 7])); // Càn -> Bĩ (#12)
    expect(reading.primaryHexagram.number).toBe(1);
    expect(reading.changedHexagram?.number).toBe(12);
    expect(reading.chuHy.movingCount).toBe(3);
    expect(reading.chuHy.focusItems).toHaveLength(2);
    expect(reading.chuHy.focusItems[0].role).toBe('chinh');
    expect(reading.chuHy.focusItems[0].hexagramSource).toBe('ban_quai');
    expect(reading.chuHy.focusItems[1].role).toBe('phu');
    expect(reading.chuHy.focusItems[1].hexagramSource).toBe('chi_quai');
  });

  it('4 hào động: đọc 2 hào TĨNH ở Chi quái, lấy hào DƯỚI làm chính', () => {
    // Động hào 1,3,4,6 -> Tĩnh hào 2 và 5
    const reading = buildFullReading(makeLines([9, 7, 9, 9, 7, 9]));
    expect(reading.chuHy.movingCount).toBe(4);
    expect(reading.chuHy.focusItems).toHaveLength(2);
    expect(reading.chuHy.focusItems[0].role).toBe('chinh');
    expect(reading.chuHy.focusItems[0].hexagramSource).toBe('chi_quai');
    expect(reading.chuHy.focusItems[0].linePosition).toBe(2);
    expect(reading.chuHy.focusItems[1].role).toBe('phu');
    expect(reading.chuHy.focusItems[1].hexagramSource).toBe('chi_quai');
    expect(reading.chuHy.focusItems[1].linePosition).toBe(5);
  });

  it('5 hào động: đọc 1 hào TĨNH duy nhất ở Chi quái', () => {
    // Tĩnh duy nhất hào 3
    const reading = buildFullReading(makeLines([9, 9, 7, 9, 9, 9]));
    expect(reading.chuHy.movingCount).toBe(5);
    expect(reading.chuHy.focusItems).toHaveLength(1);
    expect(reading.chuHy.focusItems[0].hexagramSource).toBe('chi_quai');
    expect(reading.chuHy.focusItems[0].linePosition).toBe(3);
  });

  it('6 hào động: Càn đọc Dụng Cửu, Khôn đọc Dụng Lục, 62 quẻ khác đọc Thoán từ Chi quái', () => {
    const canReading = buildFullReading(makeLines([9, 9, 9, 9, 9, 9]));
    expect(canReading.chuHy.focusItems[0].targetType).toBe('dung_cuu');
    expect(canReading.chuHy.focusItems[0].original).toContain('Kiến quần long');

    const khonReading = buildFullReading(makeLines([6, 6, 6, 6, 6, 6]));
    expect(khonReading.chuHy.focusItems[0].targetType).toBe('dung_luc');
    expect(khonReading.chuHy.focusItems[0].original).toContain('Lợi vĩnh trinh');

    // Thái (111000) động cả 6 hào -> Bĩ (000111)
    const thaiReading = buildFullReading(makeLines([9, 9, 9, 6, 6, 6]));
    expect(thaiReading.primaryHexagram.number).toBe(11);
    expect(thaiReading.changedHexagram?.number).toBe(12);
    expect(thaiReading.chuHy.focusItems[0].targetType).toBe('thoan_tu');
    expect(thaiReading.chuHy.focusItems[0].hexagramSource).toBe('chi_quai');
    expect(thaiReading.chuHy.focusItems[0].hexagramNumber).toBe(12);
  });
});

describe('Tầng 2 (Vương Bật) & Tầng 3 (Trình Di)', () => {
  it('hiển thị hộp giải thích khi hào trọng tâm Chu Hy khác Chủ hào Vương Bật', () => {
    // Quẻ Càn (Chủ hào 5), chỉ động hào 1 -> khác nhau
    const diffReading = buildFullReading(makeLines([9, 7, 7, 7, 7, 7]));
    expect(diffReading.vuongBat.comparison.status).toBe('different_in_primary');
    expect(diffReading.vuongBat.comparison.highlightBoxText).toContain(
      'Hào động cho biết tình huống cụ thể đang diễn biến'
    );

    // Quẻ Càn (Chủ hào 5), động hào 5 -> trùng khớp
    const matchReading = buildFullReading(makeLines([7, 7, 7, 7, 9, 7]));
    expect(matchReading.vuongBat.comparison.status).toBe('matched');
    expect(matchReading.vuongBat.comparison.highlightBoxText).toBeUndefined();
  });

  it('tính chính xác Đương vị, Đắc trung, Tương ứng và Thừa cương / Thừa dương', () => {
    // Quẻ Ký Tế (#63): binary 101010 — mọi hào đều Đương vị và Có ứng
    const kyTe = getHexagramByNumber(63);
    const h2 = analyzeTrinhDi(kyTe, 'ban_quai', 2);
    expect(h2.duongVi.isProper).toBe(true); // Âm ở vị trí 2 (chẵn)
    expect(h2.dacTrung.isCentral).toBe(true); // Vị trí 2 (trung nội)
    expect(h2.tuongUng.partnerPosition).toBe(5);
    expect(h2.tuongUng.hasResonance).toBe(true); // Hào 2 Âm, Hào 5 Dương
    expect(h2.lienKe.below?.classicalTerm).toContain('Thừa cương'); // Hào 2 Âm trên Hào 1 Dương
    expect(h2.lienKe.above?.classicalTerm).toContain('Nhu thừa cương'); // Hào 2 Âm dưới Hào 3 Dương
    expect(h2.reflectionQuestions).toHaveLength(3);

    // Quẻ Vị Tế (#64): binary 010101 — mọi hào đều Bất đương vị nhưng đều Có ứng
    const viTe = getHexagramByNumber(64);
    const h5 = analyzeTrinhDi(viTe, 'ban_quai', 5);
    expect(h5.duongVi.isProper).toBe(false); // Âm ở vị trí 5 (lẻ)
    expect(h5.dacTrung.isCentral).toBe(true); // Vị trí 5 (trung ngoại)
    expect(h5.tuongUng.hasResonance).toBe(true); // Hào 5 Âm, Hào 2 Dương

    // Quẻ Thuần Càn (#1): binary 111111 — mọi cặp đều Vô ứng
    const can = getHexagramByNumber(1);
    const h1 = analyzeTrinhDi(can, 'ban_quai', 1);
    expect(h1.tuongUng.hasResonance).toBe(false);
    expect(h1.lienKe.below).toBeNull();
  });

  it('tạo tóm tắt đời thường (4 thẻ thế đứng) và Prompt hỏi AI đầy đủ cho người mới', () => {
    const reading = buildFullReading(makeLines([9, 7, 7, 7, 7, 7]));
    const summary = buildPlainSummary(reading);
    expect(summary.stanceCards).toHaveLength(4);
    expect(summary.situationTitle).toContain('Thuần Càn');
    expect(summary.trajectoryTitle).toContain('Thiên Phong Cấu');

    const prompt = buildAiPrompt({
      question: 'Tôi có nên chuyển việc năm nay không?',
      reading,
      note: 'Đang phân vân giữa ổn định và thử thách mới.',
    });
    expect(prompt).toContain('Tôi có nên chuyển việc năm nay không?');
    expect(prompt).toContain('Thuần Càn');
    expect(prompt).toContain('Thiên Phong Cấu');
    expect(prompt).toContain('3 việc cụ thể NÊN LÀM');
  });
});
