/** F-03 식당 상세, 메타 정보 */
import { Router } from 'express';
import { asyncHandler, HttpError } from '../http.js';
import * as C from '../constants.js';
import { listAreas, findRestaurantById } from '../data/restaurantRepository.js';
import { walkingMinutes } from '../engine/filters.js';
import { notices } from '../engine/explain.js';

export function restaurantsRouter() {
  const r = Router();

  r.get('/meta', (_req, res) => {
    res.json({
      areas: listAreas(),
      goals: C.GOALS,
      categories: C.CATEGORIES,
      avoidOptions: C.AVOID_OPTIONS,
      allergens: C.ALLERGENS,
      conditions: C.CONDITIONS,
      rejectReasons: C.REJECT_REASONS,
      diningTypes: C.DINING_TYPES,
    });
  });

  r.get('/restaurants/:id', asyncHandler(async (req, res) => {
    const restaurant = await findRestaurantById(req.params.id);
    if (!restaurant) throw new HttpError(404, '식당을 찾을 수 없습니다.');
    res.json({
      ...restaurant,
      walkingMinutes: walkingMinutes(restaurant.distance),
      menus: restaurant.menus.map((m) => ({ ...m, notices: notices(m) })),
    });
  }));

  return r;
}
