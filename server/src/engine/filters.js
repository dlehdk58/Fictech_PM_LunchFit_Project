/**
 * Step 1. 필수 조건 필터링 (PRD 3.5)
 * 점수 계산 이전에 처리하며, 탈락 사유를 함께 기록한다.
 */

/** 도보 분속(m/분). 직장인 평균 보행 속도 기준 가정값 */
export const WALK_METERS_PER_MIN = 75;
/** 주문·대기 등 여유 시간(분) */
export const BUFFER_MINUTES = 5;

export function walkingMinutes(distance) {
  return Math.max(1, Math.ceil(distance / WALK_METERS_PER_MIN));
}

/** 왕복 이동 + 식사 + 여유 시간 */
export function totalMinutes(distance, serveMinutes) {
  return walkingMinutes(distance) * 2 + serveMinutes + BUFFER_MINUTES;
}

export const EXCLUDE_REASONS = {
  ALLERGEN: 'allergen',
  ALLERGEN_UNVERIFIED: 'allergen_unverified',
  OVER_BUDGET: 'over_budget',
  CLOSED: 'closed',
  TOO_FAR: 'too_far',
  AVOIDED: 'avoided',
  REJECTED: 'rejected',
};

/**
 * @param {object} args
 * @param {object} args.restaurant
 * @param {object} args.menu
 * @param {object} args.profile  { allergies, avoid }
 * @param {object} args.today    { budget, availableTime, weekday }
 * @param {object} args.session  { rejectedMenuIds, excludedCategories }
 * @returns {string|null} 탈락 사유. 통과하면 null
 */
export function checkHardConstraints({ restaurant, menu, profile, today, session }) {
  const allergies = profile.allergies ?? [];

  if (session.rejectedMenuIds?.includes(menu.id)) return EXCLUDE_REASONS.REJECTED;

  if (allergies.length > 0) {
    // 알레르기 정보가 확인되지 않은 메뉴는 안전하다고 간주하지 않는다.
    if (menu.allergens == null) return EXCLUDE_REASONS.ALLERGEN_UNVERIFIED;
    if (menu.allergens.some((a) => allergies.includes(a))) return EXCLUDE_REASONS.ALLERGEN;
  }

  if (menu.price > today.budget) return EXCLUDE_REASONS.OVER_BUDGET;

  if (restaurant.closedDays.includes(today.weekday)) return EXCLUDE_REASONS.CLOSED;

  if (totalMinutes(restaurant.distance, menu.serveMinutes) > today.availableTime) return EXCLUDE_REASONS.TOO_FAR;

  const avoid = profile.avoid ?? [];
  if (menu.tags.some((t) => avoid.includes(t))) return EXCLUDE_REASONS.AVOIDED;

  if (session.excludedCategories?.includes(restaurant.category)) return EXCLUDE_REASONS.AVOIDED;

  return null;
}
