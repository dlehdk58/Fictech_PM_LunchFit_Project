/** 서비스 전반에서 쓰는 선택지. /api/meta 로 클라이언트에 그대로 내려준다. */

export const GOALS = [
  { value: 'weight_management', label: '체중 관리' },
  { value: 'muscle_gain', label: '근력·단백질 보충' },
  { value: 'balanced', label: '영양 균형' },
  { value: 'none', label: '특별한 목표 없음' },
];

export const CATEGORIES = ['한식', '일식', '중식', '양식', '샐러드', '분식', '아시안'];

/** 비선호(제외) 조건 → 메뉴 태그 */
export const AVOID_OPTIONS = [
  { value: 'fried', label: '튀김류' },
  { value: 'spicy', label: '매운 음식' },
  { value: 'soup', label: '국물 요리' },
];

export const ALLERGENS = ['땅콩', '견과류', '갑각류', '생선', '우유', '계란', '밀', '대두'];

export const CONDITIONS = [
  { value: 'normal', label: '평소처럼' },
  { value: 'light_meal', label: '가볍게 먹고 싶음' },
  { value: 'comfort_food', label: '든든하게 먹고 싶음' },
];

export const REJECT_REASONS = [
  { value: 'price', label: '가격이 부담돼요' },
  { value: 'distance', label: '너무 멀어요' },
  { value: 'taste', label: '당기지 않아요' },
  { value: 'health', label: '건강 목표와 안 맞아요' },
];

export const DINING_TYPES = [
  { value: 'solo', label: '혼밥' },
  { value: 'group', label: '동료와 함께' },
];
