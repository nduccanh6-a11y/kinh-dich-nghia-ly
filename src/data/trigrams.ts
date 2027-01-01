import type { TrigramInfo, TrigramKey } from '../engine/types';

export const TRIGRAMS: Record<TrigramKey, TrigramInfo> = {
  qian: {
    key: 'qian',
    binary: '111',
    name: 'Càn',
    hanzi: '乾',
    unicode: '☰',
    nature: 'Trời',
    virtue: 'Kiện (Cương kiện, sáng tạo)',
    family: 'Phụ',
  },
  kun: {
    key: 'kun',
    binary: '000',
    name: 'Khôn',
    hanzi: '坤',
    unicode: '☷',
    nature: 'Đất',
    virtue: 'Thuận (Nhu thuận, bao dung)',
    family: 'Mẫu',
  },
  zhen: {
    key: 'zhen',
    binary: '100',
    name: 'Chấn',
    hanzi: '震',
    unicode: '☳',
    nature: 'Sấm',
    virtue: 'Động (Khởi phát, chấn động)',
    family: 'Trưởng nam',
  },
  xun: {
    key: 'xun',
    binary: '011',
    name: 'Tốn',
    hanzi: '巽',
    unicode: '☴',
    nature: 'Gió',
    virtue: 'Nhập (Thấm nhuần, thuận nhập)',
    family: 'Trưởng nữ',
  },
  kan: {
    key: 'kan',
    binary: '010',
    name: 'Khảm',
    hanzi: '坎',
    unicode: '☵',
    nature: 'Nước',
    virtue: 'Hãm (Hiểm trở, sâu lắng)',
    family: 'Trung nam',
  },
  li: {
    key: 'li',
    binary: '101',
    name: 'Ly',
    hanzi: '離',
    unicode: '☲',
    nature: 'Lửa',
    virtue: 'Lệ (Sáng tỏ, nương tựa)',
    family: 'Trung nữ',
  },
  gen: {
    key: 'gen',
    binary: '001',
    name: 'Cấn',
    hanzi: '艮',
    unicode: '☶',
    nature: 'Núi',
    virtue: 'Chỉ (Dừng lại, tĩnh định)',
    family: 'Thiếu nam',
  },
  dui: {
    key: 'dui',
    binary: '110',
    name: 'Đoài',
    hanzi: '兌',
    unicode: '☱',
    nature: 'Đầm',
    virtue: 'Duyệt (Hòa duyệt, trao đổi)',
    family: 'Thiếu nữ',
  },
};

export const TRIGRAM_BY_BINARY: Record<string, TrigramInfo> = Object.values(
  TRIGRAMS
).reduce<Record<string, TrigramInfo>>((acc, item) => {
  acc[item.binary] = item;
  return acc;
}, {});
