/** F-02 당일 조건 → F-05 추천 → F-06 추천 이유, 추천 피드백 */
import { Router } from 'express';
import { asyncHandler, HttpError, validate } from '../http.js';
import { CONDITIONS, REJECT_REASONS, CATEGORIES } from '../constants.js';
import { listAreas, findRestaurantsByArea } from '../data/restaurantRepository.js';
import { recommend } from '../engine/recommend.js';

const RECENT_DAYS = 5;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** 서비스 기준 시간대(한국)의 오늘 요일 */
export function seoulWeekday(date = new Date()) {
  const short = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', weekday: 'short' }).format(date);
  return WEEKDAYS.indexOf(short);
}

export function recommendationsRouter(store) {
  const r = Router();

  r.post('/recommendations', asyncHandler(async (req, res) => {
    const input = validate(req.body, {
      userId: { type: 'string', required: true },
      area: { type: 'string', required: true, oneOf: listAreas() },
      budget: { type: 'number', required: true, min: 3000, max: 50000 },
      availableTime: { type: 'number', required: true, min: 10, max: 120 },
      condition: { type: 'string', default: 'normal', oneOf: CONDITIONS.map((c) => c.value) },
      weekday: { type: 'number', min: 0, max: 6 }, // 테스트·시연용 요일 지정
    });
    const session = validate(req.body?.session ?? {}, {
      rejectedMenuIds: { type: 'array', default: [] },
      rejectReasons: { type: 'array', default: [], itemsOneOf: REJECT_REASONS.map((x) => x.value) },
      excludedCategories: { type: 'array', default: [], itemsOneOf: CATEGORIES },
    });

    const user = store.get('users', input.userId);
    if (!user) throw new HttpError(404, '사용자를 찾을 수 없습니다.');

    const since = Date.now() - RECENT_DAYS * 24 * 60 * 60 * 1000;
    const recentMeals = store
      .find('meals', (m) => m.userId === user.id && Date.parse(m.createdAt) >= since)
      .map((m) => ({ menuId: m.menuId, category: m.category }));

    const today = {
      budget: input.budget,
      availableTime: input.availableTime,
      condition: input.condition,
      weekday: input.weekday ?? seoulWeekday(),
    };

    const result = recommend({
      restaurants: await findRestaurantsByArea(input.area),
      profile: user.profile,
      today,
      session,
      recentMeals,
    });

    // 추천 결과와 근거를 함께 저장해 사후 평가가 가능하도록 한다 (PRD 3.4)
    const log = store.insert('recommendations', {
      userId: user.id,
      area: input.area,
      today,
      session,
      weights: result.weights,
      excluded: result.excluded,
      items: result.items.map(({ rank, score, breakdown, reason, menu, restaurant }) => ({
        rank, score, breakdown, reason, menuId: menu.id, restaurantId: restaurant.id,
      })),
    });

    res.json({ id: log.id, area: input.area, today, ...result });
  }));

  r.post('/recommendations/:id/feedback', asyncHandler(async (req, res) => {
    const rec = store.get('recommendations', req.params.id);
    if (!rec) throw new HttpError(404, '추천 기록을 찾을 수 없습니다.');
    const body = validate(req.body, {
      action: { type: 'string', required: true, oneOf: ['select', 'reject', 'more'] },
      menuId: { type: 'string' },
      reason: { type: 'string', oneOf: REJECT_REASONS.map((x) => x.value) },
    });
    if (body.action === 'reject' && !body.reason) throw new HttpError(400, '거절 사유를 선택해 주세요.');
    const fb = store.insert('feedback', { recommendationId: rec.id, userId: rec.userId, ...body });
    res.status(201).json(fb);
  }));

  return r;
}
