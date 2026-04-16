import { Solar, Lunar } from 'lunar-javascript';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type Gender = 'Nam' | 'Nữ';
export type Direction = 'Đông' | 'Tây' | 'Nam' | 'Bắc' | 'Đông Bắc' | 'Đông Nam' | 'Tây Bắc' | 'Tây Nam';

export interface FengShuiResult {
  cungMenh: string;
  hanh: string;
  nhom: 'Đông Tứ Mệnh' | 'Tây Tứ Mệnh';
  huongTot: string[];
  huongXau: string[];
  mauSac: {
    tuongSinh: string;
    tuongHop: string;
    kiengKy: string;
  };
}

const CUNG_DATA: Record<number, { name: string; hanh: string; group: 'Đông Tứ Mệnh' | 'Tây Tứ Mệnh' }> = {
  1: { name: 'Khảm', hanh: 'Thủy', group: 'Đông Tứ Mệnh' },
  2: { name: 'Khôn', hanh: 'Thổ', group: 'Tây Tứ Mệnh' },
  3: { name: 'Chấn', hanh: 'Mộc', group: 'Đông Tứ Mệnh' },
  4: { name: 'Tốn', hanh: 'Mộc', group: 'Đông Tứ Mệnh' },
  6: { name: 'Càn', hanh: 'Kim', group: 'Tây Tứ Mệnh' },
  7: { name: 'Đoài', hanh: 'Kim', group: 'Tây Tứ Mệnh' },
  8: { name: 'Cấn', hanh: 'Thổ', group: 'Tây Tứ Mệnh' },
  9: { name: 'Ly', hanh: 'Hỏa', group: 'Đông Tứ Mệnh' },
};

const HUONG_TOT_MAP: Record<string, string[]> = {
  'Khảm': ['Bắc (Sinh Khí)', 'Nam (Diên Niên)', 'Đông (Thiên Y)', 'Đông Nam (Phục Vị)'],
  'Khôn': ['Đông Bắc (Sinh Khí)', 'Tây Bắc (Diên Niên)', 'Tây (Thiên Y)', 'Tây Nam (Phục Vị)'],
  'Chấn': ['Nam (Sinh Khí)', 'Bắc (Diên Niên)', 'Đông Nam (Thiên Y)', 'Đông (Phục Vị)'],
  'Tốn': ['Bắc (Sinh Khí)', 'Nam (Diên Niên)', 'Đông (Thiên Y)', 'Đông Nam (Phục Vị)'],
  'Càn': ['Tây (Sinh Khí)', 'Tây Nam (Diên Niên)', 'Đông Bắc (Thiên Y)', 'Tây Bắc (Phục Vị)'],
  'Đoài': ['Tây Bắc (Sinh Khí)', 'Đông Bắc (Diên Niên)', 'Tây Nam (Thiên Y)', 'Tây (Phục Vị)'],
  'Cấn': ['Tây Nam (Sinh Khí)', 'Tây (Diên Niên)', 'Tây Bắc (Thiên Y)', 'Đông Bắc (Phục Vị)'],
  'Ly': ['Đông (Sinh Khí)', 'Bắc (Diên Niên)', 'Đông Nam (Thiên Y)', 'Nam (Phục Vị)'],
};

const MAU_SAC_MAP: Record<string, any> = {
  'Kim': { tuongSinh: 'Vàng, Nâu đất (Thổ sinh Kim)', tuongHop: 'Trắng, Xám, Ghi', kiengKy: 'Đỏ, Hồng, Tím (Hỏa khắc Kim)' },
  'Thủy': { tuongSinh: 'Trắng, Xám, Ghi (Kim sinh Thủy)', tuongHop: 'Đen, Xanh nước biển', kiengKy: 'Vàng, Nâu đất (Thổ khắc Thủy)' },
  'Mộc': { tuongSinh: 'Đen, Xanh nước biển (Thủy sinh Mộc)', tuongHop: 'Xanh lục', kiengKy: 'Trắng, Xám, Ghi (Kim khắc Mộc)' },
  'Hỏa': { tuongSinh: 'Xanh lục (Mộc sinh Hỏa)', tuongHop: 'Đỏ, Hồng, Tím', kiengKy: 'Đen, Xanh nước biển (Thủy khắc Hỏa)' },
  'Thổ': { tuongSinh: 'Đỏ, Hồng, Tím (Hỏa sinh Thổ)', tuongHop: 'Vàng, Nâu đất', kiengKy: 'Xanh lục (Mộc khắc Thổ)' },
};

export function calculateBatTrach(birthDate: Date, gender: Gender): FengShuiResult {
  const solar = Solar.fromDate(birthDate);
  const lunar = solar.getLunar();
  const year = lunar.getYear();

  // Calculate sum of digits of year
  let sum = year.toString().split('').reduce((acc, digit) => acc + parseInt(digit), 0);
  while (sum >= 10) {
    sum = sum.toString().split('').reduce((acc, digit) => acc + parseInt(digit), 0);
  }

  let cungIndex: number;
  const is2000s = year >= 2000;

  if (gender === 'Nam') {
    cungIndex = is2000s ? 9 - sum : 10 - sum;
    if (cungIndex <= 0) cungIndex += 9;
    if (cungIndex === 5) cungIndex = 2; // Nam số 5 tính là Khôn
  } else {
    cungIndex = is2000s ? 6 + sum : 5 + sum;
    if (cungIndex > 9) cungIndex -= 9;
    if (cungIndex === 5) cungIndex = 8; // Nữ số 5 tính là Cấn
  }
  
  // Final normalization
  while (cungIndex > 9) {
    cungIndex = cungIndex.toString().split('').reduce((acc, digit) => acc + parseInt(digit), 0);
  }
  if (cungIndex === 0) cungIndex = 9;

  const cungInfo = CUNG_DATA[cungIndex];
  const huongTot = HUONG_TOT_MAP[cungInfo.name];
  const allHuong: Direction[] = ['Đông', 'Tây', 'Nam', 'Bắc', 'Đông Bắc', 'Đông Nam', 'Tây Bắc', 'Tây Nam'];
  const huongXau = allHuong.filter(h => !huongTot.some(ht => ht.startsWith(h)));

  return {
    cungMenh: cungInfo.name,
    hanh: cungInfo.hanh,
    nhom: cungInfo.group,
    huongTot,
    huongXau,
    mauSac: MAU_SAC_MAP[cungInfo.hanh],
  };
}
