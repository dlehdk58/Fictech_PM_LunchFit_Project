import { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { Chips, Field } from './ui.jsx';

export const EMPTY_PROFILE = {
  nickname: '',
  goal: 'weight_management',
  preferredCategories: [],
  avoid: [],
  allergies: [],
  defaultBudget: 12000,
  defaultArea: '강남역',
  diningType: 'solo',
};

/** 온보딩과 내 정보 화면에서 함께 쓰는 프로필 입력 폼 (F-01) */
export default function ProfileForm({ initial = EMPTY_PROFILE, submitLabel, onSubmit }) {
  const { meta } = useApp();
  const [form, setForm] = useState({ ...EMPTY_PROFILE, ...initial });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSubmit({ ...form, defaultBudget: Number(form.defaultBudget) });
    } catch (err) {
      setError(err.details?.join(' ') || err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="stack">
      <Field label="닉네임" hint="선택">
        <input value={form.nickname} onChange={(e) => set('nickname')(e.target.value)} placeholder="예: 도아" maxLength={20} />
      </Field>

      <Field label="식사 목표">
        <Chips options={meta.goals} value={form.goal} onChange={set('goal')} ariaLabel="식사 목표" />
      </Field>

      <Field label="좋아하는 음식" hint="여러 개 선택">
        <Chips multiple options={meta.categories} value={form.preferredCategories} onChange={set('preferredCategories')} ariaLabel="선호 음식" />
      </Field>

      <Field label="피하고 싶은 음식" hint="추천에서 제외해요">
        <Chips multiple options={meta.avoidOptions} value={form.avoid} onChange={set('avoid')} ariaLabel="비선호 음식" />
      </Field>

      <Field label="알레르기" hint="해당 성분이 있거나 확인되지 않은 메뉴는 제외해요">
        <Chips multiple options={meta.allergens} value={form.allergies} onChange={set('allergies')} ariaLabel="알레르기" />
      </Field>

      <div className="row-2">
        <Field label="회사 근처">
          <select value={form.defaultArea} onChange={(e) => set('defaultArea')(e.target.value)}>
            {meta.areas.map((a) => <option key={a}>{a}</option>)}
          </select>
        </Field>
        <Field label="1끼 예산">
          <div className="input-suffix">
            <input type="number" inputMode="numeric" min={3000} max={50000} step={500}
              value={form.defaultBudget} onChange={(e) => set('defaultBudget')(e.target.value)} />
            <span>원</span>
          </div>
        </Field>
      </div>

      <Field label="주로 누구와 먹나요">
        <Chips options={meta.diningTypes} value={form.diningType} onChange={set('diningType')} ariaLabel="식사 형태" />
      </Field>

      {error && <p className="error-text">{error}</p>}
      <button className="btn primary block" disabled={saving}>{saving ? '저장 중…' : submitLabel}</button>
    </form>
  );
}
