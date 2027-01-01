import { getHexagramByBinary } from '../data';
import type {
  CastLine,
  CoinFace,
  HexagramData,
  LineKind,
  LinePosition,
  LineSum,
} from './types';

export function throwSingleCoin(): CoinFace {
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    globalThis.crypto.getRandomValues(arr);
    return arr[0] % 2 === 0 ? 2 : 3;
  }
  return Math.random() < 0.5 ? 2 : 3;
}

export function throwThreeCoins(): [CoinFace, CoinFace, CoinFace] {
  return [throwSingleCoin(), throwSingleCoin(), throwSingleCoin()];
}

export function coinsFromSum(sum: LineSum): [CoinFace, CoinFace, CoinFace] {
  switch (sum) {
    case 6:
      return [2, 2, 2];
    case 7:
      return [2, 2, 3];
    case 8:
      return [2, 3, 3];
    case 9:
      return [3, 3, 3];
  }
}

export function classifyLineSum(sum: LineSum): {
  kind: LineKind;
  isYang: boolean;
  isMoving: boolean;
  changedIsYang: boolean;
} {
  switch (sum) {
    case 6:
      // 2+2+2: Lão Âm (Âm động -> biến thành Dương)
      return {
        kind: 'lao_am',
        isYang: false,
        isMoving: true,
        changedIsYang: true,
      };
    case 7:
      // 2+2+3: Thiếu Dương (Dương tĩnh)
      return {
        kind: 'thieu_duong',
        isYang: true,
        isMoving: false,
        changedIsYang: true,
      };
    case 8:
      // 2+3+3: Thiếu Âm (Âm tĩnh)
      return {
        kind: 'thieu_am',
        isYang: false,
        isMoving: false,
        changedIsYang: false,
      };
    case 9:
      // 3+3+3: Lão Dương (Dương động -> biến thành Âm)
      return {
        kind: 'lao_duong',
        isYang: true,
        isMoving: true,
        changedIsYang: false,
      };
  }
}

export function createCastLineFromCoins(
  position: LinePosition,
  coins: [CoinFace, CoinFace, CoinFace]
): CastLine {
  const sum = (coins[0] + coins[1] + coins[2]) as LineSum;
  const info = classifyLineSum(sum);
  return {
    position,
    coins,
    sum,
    ...info,
  };
}

export function createCastLineFromSum(
  position: LinePosition,
  sum: LineSum
): CastLine {
  return createCastLineFromCoins(position, coinsFromSum(sum));
}

export function castFullHexagramRandom(): CastLine[] {
  const positions: LinePosition[] = [1, 2, 3, 4, 5, 6];
  return positions.map((pos) => createCastLineFromCoins(pos, throwThreeCoins()));
}

export function getLineKindInfo(kind: LineKind): {
  name: string;
  polarity: 'Dương' | 'Âm';
  state: 'Động' | 'Tĩnh';
  symbol: string;
  shortDesc: string;
} {
  switch (kind) {
    case 'lao_am':
      return {
        name: 'Lão Âm',
        polarity: 'Âm',
        state: 'Động',
        symbol: '×',
        shortDesc: 'Hào Âm động ➔ biến thành Dương',
      };
    case 'thieu_duong':
      return {
        name: 'Thiếu Dương',
        polarity: 'Dương',
        state: 'Tĩnh',
        symbol: '—',
        shortDesc: 'Hào Dương tĩnh',
      };
    case 'thieu_am':
      return {
        name: 'Thiếu Âm',
        polarity: 'Âm',
        state: 'Tĩnh',
        symbol: '- -',
        shortDesc: 'Hào Âm tĩnh',
      };
    case 'lao_duong':
      return {
        name: 'Lão Dương',
        polarity: 'Dương',
        state: 'Động',
        symbol: '○',
        shortDesc: 'Hào Dương động ➔ biến thành Âm',
      };
  }
}

export function normalizeLines(lines: CastLine[]): CastLine[] {
  if (lines.length !== 6) {
    throw new Error(`Một quẻ Kinh Dịch phải có đủ 6 hào, hiện có ${lines.length}.`);
  }
  const sorted = [...lines].sort((a, b) => a.position - b.position);
  for (let i = 0; i < 6; i++) {
    if (sorted[i].position !== i + 1) {
      throw new Error('Thứ tự 6 hào không hợp lệ (phải đủ từ hào 1 đến hào 6).');
    }
  }
  return sorted;
}

export function getPrimaryBinary(lines: CastLine[]): string {
  return normalizeLines(lines)
    .map((l) => (l.isYang ? '1' : '0'))
    .join('');
}

export function getChangedBinary(lines: CastLine[]): string {
  return normalizeLines(lines)
    .map((l) => (l.changedIsYang ? '1' : '0'))
    .join('');
}

/**
 * Hỗ quái: lấy hào 2-3-4 làm Nội quái, hào 3-4-5 làm Ngoại quái.
 */
export function getMutualBinary(primaryBinary: string): string {
  if (primaryBinary.length !== 6) {
    throw new Error('Mã nhị phân quẻ phải gồm đúng 6 ký tự.');
  }
  const innerMutual = primaryBinary.slice(1, 4); // Hào 2, 3, 4
  const outerMutual = primaryBinary.slice(2, 5); // Hào 3, 4, 5
  return innerMutual + outerMutual;
}

export function resolveHexagrams(lines: CastLine[]): {
  normalizedLines: CastLine[];
  primaryHexagram: HexagramData;
  changedHexagram: HexagramData | null;
  mutualHexagram: HexagramData;
} {
  const normalizedLines = normalizeLines(lines);
  const hasMoving = normalizedLines.some((l) => l.isMoving);
  const primaryBinary = getPrimaryBinary(normalizedLines);
  const primaryHexagram = getHexagramByBinary(primaryBinary);
  const changedHexagram = hasMoving
    ? getHexagramByBinary(getChangedBinary(normalizedLines))
    : null;
  const mutualHexagram = getHexagramByBinary(getMutualBinary(primaryBinary));

  return {
    normalizedLines,
    primaryHexagram,
    changedHexagram,
    mutualHexagram,
  };
}
