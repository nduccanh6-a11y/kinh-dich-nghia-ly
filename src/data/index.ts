import type { HexagramData } from '../engine/types';
import { HEXAGRAMS_01_16 } from './hexagrams_01_16';
import { HEXAGRAMS_17_32 } from './hexagrams_17_32';
import { HEXAGRAMS_33_48 } from './hexagrams_33_48';
import { HEXAGRAMS_49_64 } from './hexagrams_49_64';

export { TRIGRAMS, TRIGRAM_BY_BINARY } from './trigrams';

export const HEXAGRAMS: HexagramData[] = [
  ...HEXAGRAMS_01_16,
  ...HEXAGRAMS_17_32,
  ...HEXAGRAMS_33_48,
  ...HEXAGRAMS_49_64,
];

const BY_BINARY = new Map<string, HexagramData>(
  HEXAGRAMS.map((h) => [h.binary, h])
);

const BY_NUMBER = new Map<number, HexagramData>(
  HEXAGRAMS.map((h) => [h.number, h])
);

export function getHexagramByBinary(binary: string): HexagramData {
  const found = BY_BINARY.get(binary);
  if (!found) {
    throw new Error(`Không tìm thấy quẻ ứng với mã nhị phân: ${binary}`);
  }
  return found;
}

export function getHexagramByNumber(num: number): HexagramData {
  const found = BY_NUMBER.get(num);
  if (!found) {
    throw new Error(`Không tìm thấy quẻ số: ${num}`);
  }
  return found;
}
