import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { JsonStore } from '../src/store/jsonStore.js';

let server;
let base;

before(async () => {
  const app = createApp({ store: new JsonStore(null) }); // 메모리 모드
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://localhost:${server.address().port}/api`;
});
after(() => server.close());

const call = async (method, path, body) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
};

const profile = {
  goal: 'weight_management',
  preferredCategories: ['한식', '일식'],
  avoid: ['fried'],
  allergies: ['땅콩'],
  defaultBudget: 12000,
  defaultArea: '강남역',
};

test('전체 흐름: 가입 → 추천 → 거절·재추천 → 식사 기록 → 만족도', async () => {
  const meta = await call('GET', '/meta');
  assert.equal(meta.status, 200);
  assert.ok(meta.body.areas.includes('강남역'));

  const created = await call('POST', '/users', { profile });
  assert.equal(created.status, 201);
  const userId = created.body.id;

  const req = { userId, area: '강남역', budget: 12000, availableTime: 40, condition: 'normal', weekday: 2 };
  const rec = await call('POST', '/recommendations', req);
  assert.equal(rec.status, 200);
  assert.equal(rec.body.items.length, 3);
  const first = rec.body.items[0];

  const fb = await call('POST', `/recommendations/${rec.body.id}/feedback`, { action: 'reject', menuId: first.menu.id, reason: 'price' });
  assert.equal(fb.status, 201);

  const rec2 = await call('POST', '/recommendations', {
    ...req, session: { rejectedMenuIds: [first.menu.id], rejectReasons: ['price'] },
  });
  assert.ok(rec2.body.items.every((i) => i.menu.id !== first.menu.id));

  const detail = await call('GET', `/restaurants/${first.restaurant.id}`);
  assert.equal(detail.status, 200);
  assert.ok(detail.body.menus.length > 0);

  const meal = await call('POST', `/users/${userId}/meals`, { menuId: first.menu.id, recommendationId: rec.body.id });
  assert.equal(meal.status, 201);

  const rated = await call('PATCH', `/meals/${meal.body.id}`, { satisfaction: 5 });
  assert.equal(rated.body.satisfaction, 5);

  const user = await call('GET', `/users/${userId}`);
  assert.equal(user.body.profile.categoryAffinity[first.restaurant.category], 5);

  const meals = await call('GET', `/users/${userId}/meals`);
  assert.equal(meals.body.length, 1);
});

test('잘못된 입력은 400', async () => {
  const bad = await call('POST', '/users', { profile: { ...profile, goal: 'x', defaultBudget: 'abc' } });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.details.length >= 2);
});

test('없는 사용자는 404', async () => {
  const r = await call('POST', '/recommendations', { userId: 'nope', area: '강남역', budget: 10000, availableTime: 30 });
  assert.equal(r.status, 404);
});
