/**
 * 식당·메뉴 데이터 접근 계층.
 * 지금은 가상 데이터를 쓰지만, 이 파일의 함수 시그니처만 유지하면
 * 장소 API(카카오 로컬 등) + 메뉴/영양정보 DB로 교체할 수 있다.
 */
import { restaurants, AREAS } from './restaurants.js';

export function listAreas() {
  return AREAS;
}

/** 지역의 모든 식당 (메뉴 포함) */
export async function findRestaurantsByArea(area) {
  return restaurants.filter((r) => r.area === area);
}

export async function findRestaurantById(id) {
  return restaurants.find((r) => r.id === id) ?? null;
}

export async function findMenu(menuId) {
  for (const r of restaurants) {
    const menu = r.menus.find((m) => m.id === menuId);
    if (menu) return { restaurant: r, menu };
  }
  return null;
}
