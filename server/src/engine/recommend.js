/**
 * 추천 엔진 진입점.
 * Step 1 필수 조건 필터링 → Step 2 점수 계산 → Step 3 정렬·설명 생성
 * 외부 I/O 가 없는 순수 함수라 단위 테스트가 쉽다.
 */
import { checkHardConstraints, walkingMinutes, EXCLUDE_REASONS } from './filters.js';
import { scoreCandidate, resolveWeights } from './scoring.js';
import { explain, notices } from './explain.js';

const RELAX_HINTS = {
  [EXCLUDE_REASONS.OVER_BUDGET]: '예산을 조금 늘리면 선택지가 많아져요.',
  [EXCLUDE_REASONS.TOO_FAR]: '식사 가능 시간을 늘리면 더 먼 식당도 볼 수 있어요.',
  [EXCLUDE_REASONS.AVOIDED]: '비선호 조건을 줄이면 선택지가 많아져요.',
  [EXCLUDE_REASONS.CLOSED]: '오늘 쉬는 식당이 많아요.',
  [EXCLUDE_REASONS.ALLERGEN_UNVERIFIED]: '알레르기 정보가 확인되지 않은 메뉴는 안전을 위해 제외했어요.',
};

/**
 * @param {object} input
 * @param {object[]} input.restaurants  지역 식당 목록(메뉴 포함)
 * @param {object} input.profile        사용자 프로필
 * @param {object} input.today          { budget, availableTime, condition, weekday }
 * @param {object} [input.session]      { rejectedMenuIds, rejectReasons, excludedCategories }
 * @param {object[]} [input.recentMeals] [{ menuId, category }]
 * @param {number} [input.limit]
 */
export function recommend({ restaurants, profile, today, session = {}, recentMeals = [], limit = 3 }) {
  const weights = resolveWeights(session.rejectReasons, today.condition);
  const excluded = {};
  const scored = [];

  for (const restaurant of restaurants) {
    for (const menu of restaurant.menus) {
      const reason = checkHardConstraints({ restaurant, menu, profile, today, session });
      if (reason) {
        excluded[reason] = (excluded[reason] ?? 0) + 1;
        continue;
      }
      const { score, breakdown } = scoreCandidate({ restaurant, menu, profile, today, recentMeals, weights });
      scored.push({ restaurant, menu, score, breakdown });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.menu.price - b.menu.price);

  // 같은 식당이 TOP 3 를 독점하지 않도록 식당당 1개만
  const picked = [];
  const usedRestaurants = new Set();
  for (const c of scored) {
    if (usedRestaurants.has(c.restaurant.id)) continue;
    picked.push(c);
    usedRestaurants.add(c.restaurant.id);
    if (picked.length === limit) break;
  }

  const items = picked.map((c, i) => ({
    rank: i + 1,
    score: c.score,
    breakdown: c.breakdown,
    reason: explain({ ...c, profile, today }),
    notices: notices(c.menu),
    restaurant: {
      id: c.restaurant.id,
      name: c.restaurant.name,
      category: c.restaurant.category,
      distance: c.restaurant.distance,
      walkingMinutes: walkingMinutes(c.restaurant.distance),
      rating: c.restaurant.rating,
    },
    menu: {
      id: c.menu.id,
      name: c.menu.name,
      price: c.menu.price,
      tags: c.menu.tags,
      nutrition: c.menu.nutrition,
    },
  }));

  const hints = [];
  if (items.length < limit) {
    const top = Object.entries(excluded)
      .filter(([r]) => RELAX_HINTS[r])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2);
    for (const [r] of top) hints.push(RELAX_HINTS[r]);
  }

  return { items, weights, excluded, candidateCount: scored.length, hints };
}
