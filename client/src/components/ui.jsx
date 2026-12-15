/** 작은 공용 UI 조각들 */

export const won = (v) => `${Number(v).toLocaleString('ko-KR')}원`;

/** 단일·다중 선택 칩 */
export function Chips({ options, value, onChange, multiple = false, ariaLabel }) {
  const selected = multiple ? value : [value];
  const toggle = (v) => {
    if (!multiple) return onChange(v);
    onChange(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
  };
  return (
    <div className="chips" role={multiple ? 'group' : 'radiogroup'} aria-label={ariaLabel}>
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.value;
        const label = typeof o === 'string' ? o : o.label;
        const on = selected.includes(v);
        return (
          <button
            type="button"
            key={v}
            className={`chip ${on ? 'on' : ''}`}
            role={multiple ? 'checkbox' : 'radio'}
            aria-checked={on}
            onClick={() => toggle(v)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function Field({ label, hint, children }) {
  return (
    <div className="field">
      <div className="field-label">
        {label}
        {hint && <span className="hint">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function NutritionInfo({ nutrition, notices = [] }) {
  return (
    <div className="nutrition">
      {nutrition ? (
        <dl>
          <div><dt>열량</dt><dd>{nutrition.kcal}<small>kcal</small></dd></div>
          <div><dt>탄수화물</dt><dd>{nutrition.carbs}<small>g</small></dd></div>
          <div><dt>단백질</dt><dd>{nutrition.protein}<small>g</small></dd></div>
          <div><dt>지방</dt><dd>{nutrition.fat}<small>g</small></dd></div>
        </dl>
      ) : null}
      {notices.map((n) => <p key={n} className="notice">{n}</p>)}
    </div>
  );
}

const FACTOR_LABEL = { H: '건강 목표', P: '취향', B: '예산', D: '거리', V: '다양성' };

export function ScoreBreakdown({ breakdown, weights }) {
  return (
    <ul className="breakdown">
      {Object.keys(FACTOR_LABEL).map((k) => (
        <li key={k}>
          <span className="bk-label">{FACTOR_LABEL[k]} <small>{Math.round((weights?.[k] ?? 0) * 100)}%</small></span>
          <span className="bk-bar"><span style={{ width: `${breakdown[k]}%` }} /></span>
          <span className="bk-val">{breakdown[k]}</span>
        </li>
      ))}
    </ul>
  );
}
