import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recommend } from '../src/engine/recommend.js';
import { healthScore, resolveWeights, DEFAULT_WEIGHTS } from '../src/engine/scoring.js';
import { checkHardConstraints, totalMinutes } from '../src/engine/filters.js';
import { restaurants } from '../src/data/restaurants.js';

const gangnam = restaurants.filter((r) => r.area === '강남역');

const persona = {
  goal: 'weight_management',
  preferredCategories: ['한식', '일식'],
  avoid: ['fried'],
  allergies: ['땅콩'],
  categoryAffinity: {},
};
const weekdayLunch = { budget: 12000, availableTime: 40, condition: 'normal', weekday: 2 };

test('가중치 기본값 합은 1', () => {
  const sum = Object.values(DEFAULT_WEIGHTS).reduce((a, b) => a + b, 0);
  assert.equal(Math.round(sum * 1000) / 1000, 1);
});

test('거절 사유가 있으면 해당 가중치가 올라가고 합은 1을 유지', () => {
  const w = resolveWeights(['price']);
  assert.ok(w.B > DEFAULT_WEIGHTS.B);
  const sum = Object.values(w).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 0.001);
});

test('페르소나 시나리오: TOP 3, 모두 필수 조건 충족', () => {
  const { items } = recommend({ restaurants: gangnam, profile: persona, today: weekdayLunch });
  assert.equal(items.length, 3);
  for (const it of items) {
    const r = gangnam.find((x) => x.id === it.restaurant.id);
    const m = r.menus.find((x) => x.id === it.menu.id);
    assert.ok(m.price <= 12000, '예산 이하');
    assert.ok(m.allergens && !m.allergens.includes('땅콩'), '알레르기 성분 없음');
    assert.ok(!m.tags.includes('fried'), '비선호 제외');
    assert.ok(totalMinutes(r.distance, m.serveMinutes) <= 40, '시간 내 가능');
  }
  // 식당 중복 없음
  assert.equal(new Set(items.map((i) => i.restaurant.id)).size, 3);
  // 점수 내림차순
  assert.ok(items[0].score >= items[1].score && items[1].score >= items[2].score);
});

test('알레르기 정보가 미확인인 메뉴는 알레르기 사용자에게 추천하지 않음', () => {
  const r = gangnam.find((x) => x.id === 'r-gn-08');
  const reason = checkHardConstraints({
    restaurant: r, menu: r.menus[0], profile: persona, today: { ...weekdayLunch, budget: 20000, availableTime: 60 }, session: {},
  });
  assert.equal(reason, 'allergen_unverified');
});

test('휴무일 식당은 제외', () => {
  const r = gangnam.find((x) => x.id === 'r-gn-05'); // 월요일 휴무
  const reason = checkHardConstraints({
    restaurant: r, menu: r.menus[2], profile: { ...persona, allergies: [] }, today: { ...weekdayLunch, weekday: 1 }, session: {},
  });
  assert.equal(reason, 'closed');
});

test('거절한 메뉴는 재추천에서 빠짐', () => {
  const first = recommend({ restaurants: gangnam, profile: persona, today: weekdayLunch });
  const rejected = first.items[0].menu.id;
  const second = recommend({
    restaurants: gangnam, profile: persona, today: weekdayLunch,
    session: { rejectedMenuIds: [rejected], rejectReasons: ['taste'] },
  });
  assert.ok(second.items.every((i) => i.menu.id !== rejected));
});

test('가볍게 먹고 싶음 컨디션이면 light 메뉴가 1위', () => {
  const { items } = recommend({
    restaurants: gangnam, profile: { ...persona, allergies: [] }, today: { ...weekdayLunch, condition: 'light_meal' },
  });
  assert.ok(items[0].menu.tags.includes('light'));
});

test('최근에 먹은 메뉴는 다양성 점수가 0', () => {
  const base = recommend({ restaurants: gangnam, profile: persona, today: weekdayLunch });
  const top = base.items[0];
  const after = recommend({
    restaurants: gangnam, profile: persona, today: weekdayLunch,
    recentMeals: [{ menuId: top.menu.id, category: top.restaurant.category }],
  });
  const same = after.items.find((i) => i.menu.id === top.menu.id);
  if (same) assert.equal(same.breakdown.V, 0);
});

test('조건이 너무 빡빡하면 조건 완화 안내를 준다', () => {
  const { items, hints } = recommend({
    restaurants: gangnam, profile: persona, today: { ...weekdayLunch, budget: 7000 },
  });
  assert.ok(items.length < 3);
  assert.ok(hints.length > 0);
});

test('영양정보가 없으면 건강 점수는 중립 50', () => {
  assert.equal(healthScore('weight_management', null), 50);
});

test('든든하게 먹고 싶음 컨디션이면 든든한 메뉴가 TOP 3 에 들어간다', () => {
  const { items } = recommend({
    restaurants: gangnam, profile: persona, today: { ...weekdayLunch, budget: 13000, condition: 'comfort_food' },
  });
  assert.ok(items.some((i) => i.menu.tags.includes('hearty')));
});
