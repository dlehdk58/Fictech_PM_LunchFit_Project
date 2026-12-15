/**
 * 가상 식당·메뉴 데이터 (MVP용)
 *
 * 모든 식당명·메뉴·가격·영양정보는 기능 검증을 위한 가상 데이터다.
 * 실제 서비스에서는 장소 API(카카오·네이버 등)와 메뉴/영양정보 DB로 교체한다.
 * → src/data/restaurantRepository.js 의 인터페이스만 유지하면 된다.
 *
 * 필드 설명
 * - distance      : 기준 지점(역)으로부터의 거리(m)
 * - closedDays    : 휴무 요일 (0=일 ~ 6=토)
 * - tags          : light(가벼움) | hearty(든든함) | fried(튀김) | spicy(매움) | soup(국물) | protein(고단백)
 * - serveMinutes  : 주문부터 식사 완료까지 예상 소요 시간(분)
 * - nutrition     : null 이면 영양정보 미확인
 *     source: 'restaurant'(식당 제공) | 'estimated'(영양성분 DB 기반 추정)
 * - allergens     : 확인된 알레르기 유발 성분 목록. null 이면 미확인(안전하다고 간주하지 않음)
 */

const n = (kcal, protein, carbs, fat, source = 'restaurant') => ({ kcal, protein, carbs, fat, source });

export const AREAS = ['강남역', '판교역'];

export const restaurants = [
  // ───────────── 강남역 ─────────────
  {
    id: 'r-gn-01', name: '건강한 한끼', area: '강남역', category: '한식', distance: 350, rating: 4.5, closedDays: [0],
    menus: [
      { id: 'm-gn-01-1', name: '닭가슴살 비빔밥', price: 10000, tags: ['light', 'protein'], serveMinutes: 20, nutrition: n(520, 34, 68, 12), allergens: ['대두', '계란'] },
      { id: 'm-gn-01-2', name: '현미 제육 정식', price: 11000, tags: ['hearty', 'spicy'], serveMinutes: 22, nutrition: n(780, 32, 92, 28), allergens: ['대두', '밀'] },
    ],
  },
  {
    id: 'r-gn-02', name: '샐러드키친', area: '강남역', category: '샐러드', distance: 500, rating: 4.3, closedDays: [0, 6],
    menus: [
      { id: 'm-gn-02-1', name: '그릴드 치킨 샐러드', price: 11500, tags: ['light', 'protein'], serveMinutes: 15, nutrition: n(410, 35, 22, 18), allergens: ['우유'] },
      { id: 'm-gn-02-2', name: '연어 아보카도 샐러드', price: 13500, tags: ['light'], serveMinutes: 15, nutrition: n(480, 26, 20, 30), allergens: ['생선'] },
      { id: 'm-gn-02-3', name: '두부 그레인 볼', price: 10500, tags: ['light'], serveMinutes: 15, nutrition: n(450, 20, 55, 15), allergens: ['대두', '땅콩'] },
    ],
  },
  {
    id: 'r-gn-03', name: '바다포케', area: '강남역', category: '아시안', distance: 450, rating: 4.4, closedDays: [0],
    menus: [
      { id: 'm-gn-03-1', name: '연어 포케', price: 11500, tags: ['light'], serveMinutes: 15, nutrition: n(560, 28, 70, 17), allergens: ['생선', '대두'] },
      { id: 'm-gn-03-2', name: '참치 포케', price: 12000, tags: ['light', 'protein'], serveMinutes: 15, nutrition: n(530, 33, 68, 12), allergens: ['생선', '대두'] },
    ],
  },
  {
    id: 'r-gn-04', name: '두부마을', area: '강남역', category: '한식', distance: 420, rating: 4.2, closedDays: [],
    menus: [
      { id: 'm-gn-04-1', name: '두부 정식', price: 9500, tags: ['light'], serveMinutes: 20, nutrition: n(560, 26, 72, 16, 'estimated'), allergens: ['대두'] },
      { id: 'm-gn-04-2', name: '순두부찌개 정식', price: 10000, tags: ['hearty', 'soup', 'spicy'], serveMinutes: 20, nutrition: n(640, 28, 80, 22, 'estimated'), allergens: ['대두', '갑각류', '계란'] },
    ],
  },
  {
    id: 'r-gn-05', name: '스시하루', area: '강남역', category: '일식', distance: 600, rating: 4.6, closedDays: [1],
    menus: [
      { id: 'm-gn-05-1', name: '연어덮밥', price: 12500, tags: ['hearty'], serveMinutes: 20, nutrition: n(690, 30, 95, 18), allergens: ['생선', '대두', '밀'] },
      { id: 'm-gn-05-2', name: '점심 초밥 세트', price: 13000, tags: [], serveMinutes: 25, nutrition: n(620, 32, 88, 12), allergens: ['생선', '갑각류', '대두'] },
      { id: 'm-gn-05-3', name: '냉모밀', price: 9000, tags: ['light'], serveMinutes: 15, nutrition: n(430, 14, 82, 4), allergens: ['밀', '대두'] },
    ],
  },
  {
    id: 'r-gn-06', name: '카츠공방', area: '강남역', category: '일식', distance: 380, rating: 4.4, closedDays: [0],
    menus: [
      { id: 'm-gn-06-1', name: '등심 돈카츠', price: 11000, tags: ['hearty', 'fried'], serveMinutes: 20, nutrition: n(980, 38, 95, 48), allergens: ['밀', '계란', '우유'] },
      { id: 'm-gn-06-2', name: '치즈 카츠', price: 12500, tags: ['hearty', 'fried'], serveMinutes: 20, nutrition: n(1120, 42, 96, 62), allergens: ['밀', '계란', '우유'] },
    ],
  },
  {
    id: 'r-gn-07', name: '소담 불고기', area: '강남역', category: '한식', distance: 550, rating: 4.3, closedDays: [0],
    menus: [
      { id: 'm-gn-07-1', name: '소불고기 정식', price: 12000, tags: ['hearty'], serveMinutes: 22, nutrition: n(750, 36, 90, 25), allergens: ['대두', '밀'] },
      { id: 'm-gn-07-2', name: '뚝배기 불고기', price: 11000, tags: ['hearty', 'soup'], serveMinutes: 22, nutrition: n(700, 34, 85, 22), allergens: ['대두', '밀'] },
    ],
  },
  {
    id: 'r-gn-08', name: '마라공장', area: '강남역', category: '중식', distance: 650, rating: 4.1, closedDays: [],
    menus: [
      { id: 'm-gn-08-1', name: '마라탕 (기본)', price: 11000, tags: ['hearty', 'spicy', 'soup'], serveMinutes: 25, nutrition: null, allergens: null },
      { id: 'm-gn-08-2', name: '꿔바로우 세트', price: 13000, tags: ['hearty', 'fried'], serveMinutes: 25, nutrition: null, allergens: ['밀', '대두'] },
    ],
  },
  {
    id: 'r-gn-09', name: '김밥상회', area: '강남역', category: '분식', distance: 250, rating: 4.0, closedDays: [0],
    menus: [
      { id: 'm-gn-09-1', name: '참치김밥 + 라면', price: 8500, tags: ['hearty', 'soup'], serveMinutes: 15, nutrition: n(890, 26, 130, 28, 'estimated'), allergens: ['밀', '생선', '계란', '대두'] },
      { id: 'm-gn-09-2', name: '야채김밥 정식', price: 7500, tags: ['light'], serveMinutes: 12, nutrition: n(520, 14, 88, 12, 'estimated'), allergens: ['계란', '대두'] },
    ],
  },
  {
    id: 'r-gn-10', name: '쌀국수 하노이', area: '강남역', category: '아시안', distance: 480, rating: 4.3, closedDays: [],
    menus: [
      { id: 'm-gn-10-1', name: '양지 쌀국수', price: 11000, tags: ['soup', 'light'], serveMinutes: 18, nutrition: n(560, 30, 80, 10), allergens: ['대두', '생선'] },
      { id: 'm-gn-10-2', name: '분짜', price: 12000, tags: [], serveMinutes: 20, nutrition: n(680, 28, 90, 22), allergens: ['땅콩', '생선', '대두'] },
    ],
  },
  {
    id: 'r-gn-11', name: '파스타 로직', area: '강남역', category: '양식', distance: 700, rating: 4.5, closedDays: [1],
    menus: [
      { id: 'm-gn-11-1', name: '토마토 해산물 파스타', price: 14500, tags: [], serveMinutes: 25, nutrition: n(720, 30, 98, 20), allergens: ['밀', '갑각류'] },
      { id: 'm-gn-11-2', name: '닭가슴살 크림 리조또', price: 13500, tags: ['hearty'], serveMinutes: 25, nutrition: n(820, 36, 85, 36), allergens: ['우유', '밀'] },
    ],
  },
  {
    id: 'r-gn-12', name: '든든국밥', area: '강남역', category: '한식', distance: 300, rating: 4.2, closedDays: [],
    menus: [
      { id: 'm-gn-12-1', name: '돼지국밥', price: 10000, tags: ['hearty', 'soup'], serveMinutes: 15, nutrition: n(780, 38, 85, 30, 'estimated'), allergens: ['대두'] },
      { id: 'm-gn-12-2', name: '맑은 콩나물국밥', price: 8500, tags: ['soup', 'light'], serveMinutes: 12, nutrition: n(480, 18, 82, 8, 'estimated'), allergens: ['대두', '계란'] },
    ],
  },

  // ───────────── 판교역 ─────────────
  {
    id: 'r-pg-01', name: '그린볼 판교', area: '판교역', category: '샐러드', distance: 230, rating: 4.4, closedDays: [0, 6],
    menus: [
      { id: 'm-pg-01-1', name: '닭가슴살 샐러드', price: 9500, tags: ['light', 'protein'], serveMinutes: 12, nutrition: n(380, 32, 20, 16), allergens: ['계란'] },
      { id: 'm-pg-01-2', name: '스테이크 웜볼', price: 12500, tags: ['protein', 'hearty'], serveMinutes: 15, nutrition: n(620, 38, 50, 26), allergens: ['대두', '우유'] },
    ],
  },
  {
    id: 'r-pg-02', name: '포케올데이', area: '판교역', category: '아시안', distance: 380, rating: 4.3, closedDays: [0],
    menus: [
      { id: 'm-pg-02-1', name: '포케 (연어)', price: 10000, tags: ['light'], serveMinutes: 12, nutrition: n(540, 27, 68, 16), allergens: ['생선', '대두'] },
      { id: 'm-pg-02-2', name: '두부 포케', price: 9000, tags: ['light'], serveMinutes: 12, nutrition: n(470, 21, 62, 14), allergens: ['대두', '땅콩'] },
    ],
  },
  {
    id: 'r-pg-03', name: '판교김밥', area: '판교역', category: '분식', distance: 300, rating: 4.0, closedDays: [0],
    menus: [
      { id: 'm-pg-03-1', name: '김밥 정식', price: 8500, tags: [], serveMinutes: 12, nutrition: n(610, 18, 98, 15, 'estimated'), allergens: ['계란', '대두', '생선'] },
      { id: 'm-pg-03-2', name: '떡볶이 세트', price: 9000, tags: ['spicy', 'hearty'], serveMinutes: 15, nutrition: n(850, 20, 150, 18, 'estimated'), allergens: ['밀', '계란', '대두'] },
    ],
  },
  {
    id: 'r-pg-04', name: '테크노 한식뷔페', area: '판교역', category: '한식', distance: 520, rating: 4.1, closedDays: [0, 6],
    menus: [
      { id: 'm-pg-04-1', name: '오늘의 한식 뷔페', price: 8000, tags: ['hearty'], serveMinutes: 20, nutrition: null, allergens: null },
    ],
  },
  {
    id: 'r-pg-05', name: '라멘 이치', area: '판교역', category: '일식', distance: 450, rating: 4.5, closedDays: [],
    menus: [
      { id: 'm-pg-05-1', name: '돈코츠 라멘', price: 11000, tags: ['hearty', 'soup'], serveMinutes: 18, nutrition: n(890, 32, 95, 40), allergens: ['밀', '대두', '계란'] },
      { id: 'm-pg-05-2', name: '닭가슴살 덮밥', price: 9500, tags: ['protein'], serveMinutes: 15, nutrition: n(590, 36, 80, 12), allergens: ['대두', '계란', '밀'] },
    ],
  },
  {
    id: 'r-pg-06', name: '청국장집 판교', area: '판교역', category: '한식', distance: 600, rating: 4.3, closedDays: [0],
    menus: [
      { id: 'm-pg-06-1', name: '청국장 정식', price: 10000, tags: ['soup', 'hearty'], serveMinutes: 20, nutrition: n(620, 30, 82, 16, 'estimated'), allergens: ['대두'] },
      { id: 'm-pg-06-2', name: '생선구이 정식', price: 12000, tags: ['protein'], serveMinutes: 22, nutrition: n(650, 38, 78, 18, 'estimated'), allergens: ['생선', '대두'] },
    ],
  },
  {
    id: 'r-pg-07', name: '브레드앤수프', area: '판교역', category: '양식', distance: 280, rating: 4.2, closedDays: [0, 6],
    menus: [
      { id: 'm-pg-07-1', name: '단호박 수프 + 샌드위치', price: 9500, tags: ['light', 'soup'], serveMinutes: 10, nutrition: n(530, 22, 70, 18), allergens: ['밀', '우유', '계란'] },
      { id: 'm-pg-07-2', name: '치킨 랩', price: 8500, tags: ['light', 'protein'], serveMinutes: 8, nutrition: n(480, 30, 50, 16), allergens: ['밀', '우유'] },
    ],
  },
  {
    id: 'r-pg-08', name: '홍짜장', area: '판교역', category: '중식', distance: 400, rating: 4.0, closedDays: [],
    menus: [
      { id: 'm-pg-08-1', name: '짜장면', price: 8000, tags: ['hearty'], serveMinutes: 15, nutrition: n(820, 22, 130, 22, 'estimated'), allergens: ['밀', '대두'] },
      { id: 'm-pg-08-2', name: '탕수육 세트', price: 12000, tags: ['hearty', 'fried'], serveMinutes: 20, nutrition: null, allergens: ['밀', '대두', '계란'] },
    ],
  },
];
