/**
 * Step 2. 개인화 점수 계산 (PRD 3.5)
 *   S = 0.35H + 0.25P + 0.20B + 0.15D + 0.05V
 * 각 항목은 0~100 으로 정규화한다.
 */
import { walkingMinutes, BUFFER_MINUTES } from './filters.js';

export const DEFAULT_WEIGHTS = Object.freeze({ H: 0.35, P: 0.25, B: 0.2, D: 0.15, V: 0.05 });

/** 거절 사유가 있으면 해당 항목 가중치를 올린다 (세션 한정). */
const REASON_TO_FACTOR = { price: 'B', distance: 'D', health: 'H', taste: 'P' };
const REJECT_BOOST = 0.1;

const clamp = (v, min = 0, max = 100) => Math.min(max, Math.max(min, v));

/**
 * 오늘의 컨디션이 '든든하게'면 건강 목표는 유지하되 비중을 일시적으로 낮추고
 * 취향(컨디션) 비중을 올린다 (PRD 유즈케이스 ③).
 */
const COMFORT_SHIFT = 0.15;

export function resolveWeights(rejectReasons = [], condition = 'normal') {
  const w = { ...DEFAULT_WEIGHTS };
  if (condition === 'comfort_food') {
    w.H -= COMFORT_SHIFT;
    w.P += COMFORT_SHIFT;
  }
  for (const reason of rejectReasons) {
    const key = REASON_TO_FACTOR[reason];
    if (key) w[key] += REJECT_BOOST;
  }
  const sum = Object.values(w).reduce((a, b) => a + b, 0);
  for (const k of Object.keys(w)) w[k] = Number((w[k] / sum).toFixed(4));
  return w;
}

/** H: 건강 목표 적합도. 영양정보가 없으면 중립값 50 */
export function healthScore(goal, nutrition) {
  if (!nutrition) return 50;
  const { kcal, protein, carbs, fat } = nutrition;

  switch (goal) {
    case 'weight_management': {
      // 450kcal 이하면 만점, 이후 4kcal 당 1점 감점. 단백질 25g 이상이면 가점
      const base = 100 - Math.max(0, kcal - 450) / 4;
      const bonus = protein >= 25 ? 10 : 0;
      return clamp(base + bonus);
    }
    case 'muscle_gain': {
      // 단백질 35g 이상 만점. 너무 적은 열량(400 미만)은 감점
      const base = (protein / 35) * 100;
      const penalty = kcal < 400 ? 15 : 0;
      return clamp(base - penalty);
    }
    case 'balanced': {
      // 열량 비율 기준 탄 50 : 단 20 : 지 30 에서 벗어난 정도
      const total = carbs * 4 + protein * 4 + fat * 9 || 1;
      const dev =
        Math.abs((carbs * 4) / total - 0.5) +
        Math.abs((protein * 4) / total - 0.2) +
        Math.abs((fat * 9) / total - 0.3);
      return clamp(100 - dev * 150);
    }
    default:
      return 70;
  }
}

/** P: 취향 일치도 (선호 카테고리 + 만족도 누적 + 오늘 컨디션) */
export function preferenceScore({ category, tags }, profile, condition) {
  const preferred = profile.preferredCategories ?? [];
  let score = preferred.length === 0 ? 65 : preferred.includes(category) ? 85 : 50;

  const affinity = profile.categoryAffinity?.[category] ?? 0;
  score += clamp(affinity, -15, 15);

  if (condition === 'light_meal') {
    if (tags.includes('light')) score += 20;
    if (tags.includes('hearty')) score -= 15;
  } else if (condition === 'comfort_food') {
    if (tags.includes('hearty')) score += 25;
    if (tags.includes('light')) score -= 15;
  }
  return clamp(score);
}

/** B: 예산 적합도. 예산과 같으면 50, 무료면 100 */
export function budgetScore(price, budget) {
  return clamp(100 - 50 * (price / budget));
}

/** D: 거리 적합도. 가용 시간 안에서 갈 수 있는 최대 도보 시간 대비 */
export function distanceScore(distance, serveMinutes, availableTime) {
  const maxWalk = Math.max(1, (availableTime - serveMinutes - BUFFER_MINUTES) / 2);
  return clamp(100 * (1 - (walkingMinutes(distance) - 1) / maxWalk));
}

/** V: 식사 다양성. 최근 식사와 같은 메뉴면 0, 같은 카테고리면 50 */
export function varietyScore(menuId, category, recentMeals = []) {
  if (recentMeals.some((m) => m.menuId === menuId)) return 0;
  if (recentMeals.some((m) => m.category === category)) return 50;
  return 100;
}

export function scoreCandidate({ restaurant, menu, profile, today, recentMeals, weights }) {
  const breakdown = {
    H: Math.round(healthScore(profile.goal, menu.nutrition)),
    P: Math.round(preferenceScore({ category: restaurant.category, tags: menu.tags }, profile, today.condition)),
    B: Math.round(budgetScore(menu.price, today.budget)),
    D: Math.round(distanceScore(restaurant.distance, menu.serveMinutes, today.availableTime)),
    V: Math.round(varietyScore(menu.id, restaurant.category, recentMeals)),
  };
  const score = Object.entries(weights).reduce((sum, [k, w]) => sum + w * breakdown[k], 0);
  return { score: Math.round(score * 10) / 10, breakdown };
}
