/** HTTP 공통 유틸: 에러 타입, 비동기 핸들러 래퍼, 입력 검증 */

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: '요청 본문이 올바른 JSON 이 아닙니다.' });
  }
  console.error(err);
  return res.status(500).json({ error: '서버 오류가 발생했습니다.' });
}

/**
 * 간단한 스키마 검증기.
 * rules: { field: { type: 'string'|'number'|'array', required, min, max, oneOf, itemsOneOf } }
 */
export function validate(body, rules) {
  const errors = [];
  const out = {};
  for (const [key, rule] of Object.entries(rules)) {
    let v = body?.[key];
    if (v === undefined || v === null || v === '') {
      if (rule.required) errors.push(`${key} 는 필수입니다.`);
      else if (rule.default !== undefined) out[key] = rule.default;
      continue;
    }
    if (rule.type === 'number') {
      v = Number(v);
      if (!Number.isFinite(v)) { errors.push(`${key} 는 숫자여야 합니다.`); continue; }
      if (rule.min !== undefined && v < rule.min) errors.push(`${key} 는 ${rule.min} 이상이어야 합니다.`);
      if (rule.max !== undefined && v > rule.max) errors.push(`${key} 는 ${rule.max} 이하여야 합니다.`);
    } else if (rule.type === 'string') {
      if (typeof v !== 'string') { errors.push(`${key} 는 문자열이어야 합니다.`); continue; }
      v = v.trim();
      if (rule.oneOf && !rule.oneOf.includes(v)) errors.push(`${key} 값이 올바르지 않습니다.`);
    } else if (rule.type === 'array') {
      if (!Array.isArray(v)) { errors.push(`${key} 는 배열이어야 합니다.`); continue; }
      if (rule.itemsOneOf && v.some((i) => !rule.itemsOneOf.includes(i))) errors.push(`${key} 에 올바르지 않은 값이 있습니다.`);
      v = [...new Set(v)];
    }
    out[key] = v;
  }
  if (errors.length) throw new HttpError(400, '입력값을 확인해 주세요.', errors);
  return out;
}
