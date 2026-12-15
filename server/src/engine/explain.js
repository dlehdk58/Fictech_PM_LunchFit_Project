/**
 * 추천 이유 생성 (템플릿 기반)
 *
 * PRD 3.6: 추천 이유 생성은 LLM 담당이지만, LLM 실패 시 템플릿으로 대체한다.
 * MVP 는 템플릿만 사용하고, 등록된 메뉴·영양 데이터 밖의 사실은 만들지 않는다.
 * LLM 을 붙일 때는 이 함수의 결과를 fallback 으로 유지한다.
 */
import { walkingMinutes } from './filters.js';

const GOAL_PHRASE = {
  weight_management: '체중 관리',
  muscle_gain: '단백질 보충',
  balanced: '영양 균형',
};

const won = (v) => `${v.toLocaleString('ko-KR')}원`;

export function explain({ restaurant, menu, profile, today, breakdown }) {
  const parts = [];
  const goalPhrase = GOAL_PHRASE[profile.goal];

  if (goalPhrase && menu.nutrition && breakdown.H >= 70) {
    const { kcal, protein } = menu.nutrition;
    const est = menu.nutrition.source === 'estimated' ? '(추정) ' : '';
    parts.push(`${goalPhrase} 목표에 맞는 ${est}${kcal}kcal · 단백질 ${protein}g 메뉴`);
  }

  if (profile.preferredCategories?.includes(restaurant.category)) {
    parts.push(`선호하는 ${restaurant.category}`);
  }

  if (today.condition === 'light_meal' && menu.tags.includes('light')) parts.push('가볍게 먹기 좋음');
  if (today.condition === 'comfort_food' && menu.tags.includes('hearty')) parts.push('든든한 한 끼');

  const saved = today.budget - menu.price;
  if (saved >= 1000) parts.push(`예산보다 ${won(saved)} 저렴`);

  const walk = walkingMinutes(restaurant.distance);
  if (walk <= 5) parts.push(`도보 ${walk}분`);

  if (breakdown.V === 100 && parts.length < 3) parts.push('최근 먹지 않은 메뉴');

  if (parts.length === 0) parts.push('오늘 조건을 모두 충족하는 메뉴');

  return parts.slice(0, 3).join(' · ');
}

/** 화면에 함께 띄울 주의 문구 */
export function notices(menu) {
  const list = [];
  if (!menu.nutrition) list.push('영양정보가 확인되지 않은 메뉴예요.');
  else if (menu.nutrition.source === 'estimated') list.push('영양정보는 영양성분 DB 기반 추정치예요.');
  return list;
}
