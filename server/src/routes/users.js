/** F-01 사용자 프로필 설정, F-07 식사 기록 */
import { Router } from 'express';
import { asyncHandler, HttpError, validate } from '../http.js';
import { GOALS, CATEGORIES, AVOID_OPTIONS, ALLERGENS, DINING_TYPES } from '../constants.js';
import { listAreas, findMenu } from '../data/restaurantRepository.js';

const profileRules = () => ({
  nickname: { type: 'string', default: '' },
  goal: { type: 'string', required: true, oneOf: GOALS.map((g) => g.value) },
  preferredCategories: { type: 'array', default: [], itemsOneOf: CATEGORIES },
  avoid: { type: 'array', default: [], itemsOneOf: AVOID_OPTIONS.map((a) => a.value) },
  allergies: { type: 'array', default: [], itemsOneOf: ALLERGENS },
  defaultBudget: { type: 'number', required: true, min: 3000, max: 50000 },
  defaultArea: { type: 'string', required: true, oneOf: listAreas() },
  diningType: { type: 'string', default: 'solo', oneOf: DINING_TYPES.map((d) => d.value) },
});

/** 만족도 → 카테고리 선호도 보정값 */
const AFFINITY_STEP = { 5: 5, 4: 3, 3: 0, 2: -3, 1: -5 };

export function usersRouter(store) {
  const r = Router();

  const getUser = (id) => {
    const user = store.get('users', id);
    if (!user) throw new HttpError(404, '사용자를 찾을 수 없습니다.');
    return user;
  };

  r.post('/users', asyncHandler(async (req, res) => {
    const profile = validate(req.body?.profile, profileRules());
    const user = store.insert('users', { profile: { ...profile, categoryAffinity: {} } });
    res.status(201).json(user);
  }));

  r.get('/users/:id', asyncHandler(async (req, res) => {
    res.json(getUser(req.params.id));
  }));

  r.put('/users/:id/profile', asyncHandler(async (req, res) => {
    const user = getUser(req.params.id);
    const profile = validate(req.body?.profile, profileRules());
    const updated = store.update('users', user.id, {
      profile: { ...profile, categoryAffinity: user.profile.categoryAffinity ?? {} },
    });
    res.json(updated);
  }));

  // ── 식사 기록 ──
  r.get('/users/:id/meals', asyncHandler(async (req, res) => {
    getUser(req.params.id);
    const meals = store
      .find('meals', (m) => m.userId === req.params.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.json(meals);
  }));

  r.post('/users/:id/meals', asyncHandler(async (req, res) => {
    const user = getUser(req.params.id);
    const { menuId, recommendationId } = validate(req.body, {
      menuId: { type: 'string', required: true },
      recommendationId: { type: 'string' },
    });
    const found = await findMenu(menuId);
    if (!found) throw new HttpError(404, '메뉴를 찾을 수 없습니다.');
    const { restaurant, menu } = found;

    const meal = store.insert('meals', {
      userId: user.id,
      recommendationId: recommendationId ?? null,
      menuId: menu.id,
      menuName: menu.name,
      price: menu.price,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      category: restaurant.category,
      kcal: menu.nutrition?.kcal ?? null,
      satisfaction: null,
    });
    res.status(201).json(meal);
  }));

  r.patch('/meals/:mealId', asyncHandler(async (req, res) => {
    const meal = store.get('meals', req.params.mealId);
    if (!meal) throw new HttpError(404, '식사 기록을 찾을 수 없습니다.');
    const { satisfaction } = validate(req.body, { satisfaction: { type: 'number', required: true, min: 1, max: 5 } });
    const rating = Math.round(satisfaction);

    // 이전 평가가 있었다면 그 보정값을 되돌린 뒤 새 값 반영
    const user = store.get('users', meal.userId);
    if (user) {
      const affinity = { ...(user.profile.categoryAffinity ?? {}) };
      const prev = meal.satisfaction ? AFFINITY_STEP[meal.satisfaction] : 0;
      affinity[meal.category] = (affinity[meal.category] ?? 0) - prev + AFFINITY_STEP[rating];
      store.update('users', user.id, { profile: { ...user.profile, categoryAffinity: affinity } });
    }
    res.json(store.update('meals', meal.id, { satisfaction: rating }));
  }));

  return r;
}
