/** 서버 API 호출 모음. 모든 요청은 Vite 프록시를 통해 /api 로 간다. */

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(method, path, body) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? '요청에 실패했어요.', data.details);
  return data;
}

export const api = {
  meta: () => request('GET', '/meta'),

  createUser: (profile) => request('POST', '/users', { profile }),
  getUser: (id) => request('GET', `/users/${id}`),
  updateProfile: (id, profile) => request('PUT', `/users/${id}/profile`, { profile }),

  recommend: (payload) => request('POST', '/recommendations', payload),
  feedback: (recId, payload) => request('POST', `/recommendations/${recId}/feedback`, payload),

  restaurant: (id) => request('GET', `/restaurants/${id}`),

  meals: (userId) => request('GET', `/users/${userId}/meals`),
  addMeal: (userId, payload) => request('POST', `/users/${userId}/meals`, payload),
  rateMeal: (mealId, satisfaction) => request('PATCH', `/meals/${mealId}`, { satisfaction }),
};
