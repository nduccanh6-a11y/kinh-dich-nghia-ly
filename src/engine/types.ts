export type TrigramKey =
  | 'qian'
  | 'kun'
  | 'zhen'
  | 'xun'
  | 'kan'
  | 'li'
  | 'gen'
  | 'dui';

export interface TrigramInfo {
  key: TrigramKey;
  binary: string; // 3 bits from bottom (line 1) to top (line 3), '1' = Yang, '0' = Yin
  name: string;
  hanzi: string;
  unicode: string;
  nature: string; // Trời, Đất, Sấm, Gió, Nước, Lửa, Núi, Đầm
  virtue: string; // Kiện, Thuận, Động, Nhập, Hãm, Lệ, Chỉ, Duyệt
  family: string;
}

export type LinePosition = 1 | 2 | 3 | 4 | 5 | 6;

export interface HexagramLineData {
  position: LinePosition;
  label: string;
  original: string;
  translation: string;
  meaning: string;
}

export interface HexagramData {
  number: number; // 1..64 theo thứ tự Chu Văn Vương
  binary: string; // 6 bit từ hào 1 (dưới) lên hào 6 (trên), '1' = Dương, '0' = Âm
  name: string;
  shortName: string;
  hanzi: string;
  unicode: string;
  upperTrigram: TrigramKey;
  lowerTrigram: TrigramKey;
  thoanTu: {
    original: string;
    translation: string;
    meaning: string;
  };
  daiTuong: {
    original: string;
    meaning: string;
  };
  vuongBat: {
    primaryRulingLine: LinePosition;
    secondaryRulingLine?: LinePosition;
    theme: string;
    rationale: string;
  };
  lines: [
    HexagramLineData,
    HexagramLineData,
    HexagramLineData,
    HexagramLineData,
    HexagramLineData,
    HexagramLineData
  ];
  yongText?: {
    label: 'Dụng Cửu' | 'Dụng Lục';
    original: string;
    translation: string;
    meaning: string;
  };
}

/** 3 = Mặt Dương (Ngửa / Chữ), 2 = Mặt Âm (Sấp / Hình) */
export type CoinFace = 2 | 3;

export type LineSum = 6 | 7 | 8 | 9;

export type LineKind = 'lao_am' | 'thieu_duong' | 'thieu_am' | 'lao_duong';

export interface CastLine {
  position: LinePosition;
  coins: [CoinFace, CoinFace, CoinFace];
  sum: LineSum;
  kind: LineKind;
  isYang: boolean;
  isMoving: boolean;
  changedIsYang: boolean;
}

export interface ChuHyFocusItem {
  role: 'chinh' | 'phu';
  hexagramSource: 'ban_quai' | 'chi_quai';
  hexagramNumber: number;
  hexagramName: string;
  targetType: 'thoan_tu' | 'hao_tu' | 'dung_cuu' | 'dung_luc';
  linePosition?: LinePosition;
  label: string;
  original: string;
  translation: string;
  meaning: string;
}

export interface ChuHyResult {
  movingCount: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  movingPositions: LinePosition[];
  staticPositions: LinePosition[];
  ruleTitle: string;
  ruleDescription: string;
  focusItems: ChuHyFocusItem[];
  primaryLineTarget: {
    hexagramSource: 'ban_quai' | 'chi_quai';
    linePosition: LinePosition;
  } | null;
}

export interface VuongBatComparison {
  status:
    | 'matched'
    | 'different_in_primary'
    | 'shifted_to_changed'
    | 'whole_hexagram_focus';
  headline: string;
  guidance: string;
  highlightBoxText?: string;
}

export interface VuongBatResult {
  primaryRulingLine: LinePosition;
  secondaryRulingLine?: LinePosition;
  rulingLineData: HexagramLineData;
  theme: string;
  rationale: string;
  daiTuong: {
    original: string;
    meaning: string;
  };
  comparison: VuongBatComparison;
}

export interface AdjacentRelation {
  direction: 'below' | 'above';
  neighborPosition: LinePosition;
  neighborIsYang: boolean;
  relationType: string;
  classicalTerm: string;
  isFavorable: 'thuan' | 'trung_tinh' | 'can_trong';
  explanation: string;
}

export interface TrinhDiResult {
  analyzedHexagramSource: 'ban_quai' | 'chi_quai';
  analyzedHexagramNumber: number;
  analyzedHexagramName: string;
  linePosition: LinePosition;
  lineLabel: string;
  isYang: boolean;
  fallbackToRulingLine: boolean;
  duongVi: {
    isProper: boolean;
    label: 'Đương vị' | 'Bất đương vị';
    explanation: string;
  };
  dacTrung: {
    isCentral: boolean;
    label: 'Đắc trung (Trung nội)' | 'Đắc trung (Trung ngoại)' | 'Phi trung';
    explanation: string;
  };
  tuongUng: {
    partnerPosition: LinePosition;
    partnerIsYang: boolean;
    hasResonance: boolean;
    label: 'Có ứng (Tương ứng)' | 'Vô ứng (Địch ứng)';
    explanation: string;
  };
  lienKe: {
    below: AdjacentRelation | null;
    above: AdjacentRelation | null;
    tySummary: string;
  };
  overallAssessment: string;
  reflectionQuestions: [string, string, string];
}

export interface FullReading {
  lines: CastLine[];
  primaryHexagram: HexagramData;
  changedHexagram: HexagramData | null;
  mutualHexagram: HexagramData;
  chuHy: ChuHyResult;
  vuongBat: VuongBatResult;
  trinhDi: TrinhDiResult;
}

export interface SavedReading {
  id: string;
  createdAt: string;
  question: string;
  mode: 'coins' | 'manual';
  lines: CastLine[];
  note: string;
}
