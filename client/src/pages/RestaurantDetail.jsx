import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import { api } from '../api.js';
import { NutritionInfo, won } from '../components/ui.jsx';

const DAY = ['일', '월', '화', '수', '목', '금', '토'];

export default function RestaurantDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useApp();

  const [restaurant, setRestaurant] = useState(null);
  const [error, setError] = useState('');
  const [selectedMenuId, setSelectedMenuId] = useState(params.get('menu'));
  const [saving, setSaving] = useState(false);
  const [savedMeal, setSavedMeal] = useState(null);

  useEffect(() => {
    api.restaurant(id).then((r) => {
      setRestaurant(r);
      setSelectedMenuId((m) => m ?? r.menus[0]?.id);
    }).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="error-text center">{error}</p>;
  if (!restaurant) return <p className="muted center">불러오는 중…</p>;

  const recordMeal = async () => {
    setSaving(true);
    try {
      const meal = await api.addMeal(user.id, { menuId: selectedMenuId, recommendationId: params.get('rec') ?? undefined });
      setSavedMeal(meal);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const allergyHit = (menu) => menu.allergens?.filter((a) => user.profile.allergies.includes(a)) ?? [];

  return (
    <div>
      <button className="link back" onClick={() => navigate(-1)}>← 추천으로</button>

      <header className="page-head">
        <p className="muted">{restaurant.area} · {restaurant.category}</p>
        <h1>{restaurant.name}</h1>
        <p className="meta-line">
          <span>★ {restaurant.rating}</span>
          <span>{restaurant.distance}m · 도보 {restaurant.walkingMinutes}분</span>
          <span>{restaurant.closedDays.length ? `${restaurant.closedDays.map((d) => DAY[d]).join('·')} 휴무` : '연중무휴'}</span>
        </p>
      </header>

      <section className="stack">
        <h2 className="section-title">메뉴</h2>
        {restaurant.menus.map((m) => {
          const hit = allergyHit(m);
          const unknownAllergen = m.allergens == null && user.profile.allergies.length > 0;
          return (
            <label key={m.id} className={`card menu-item ${selectedMenuId === m.id ? 'selected' : ''}`}>
              <input type="radio" name="menu" checked={selectedMenuId === m.id} onChange={() => setSelectedMenuId(m.id)} />
              <div className="menu-body">
                <div className="menu-head">
                  <h3>{m.name}</h3>
                  <strong>{won(m.price)}</strong>
                </div>
                <NutritionInfo nutrition={m.nutrition} notices={m.notices} />
                <p className="small muted">
                  알레르기 성분: {m.allergens ? (m.allergens.length ? m.allergens.join(', ') : '없음') : '확인되지 않음'}
                </p>
                {hit.length > 0 && <p className="warn">⚠ 내 알레르기 성분({hit.join(', ')})이 들어 있어요.</p>}
                {unknownAllergen && <p className="warn">⚠ 알레르기 정보가 확인되지 않아 식당에 꼭 확인해 주세요.</p>}
              </div>
            </label>
          );
        })}
      </section>

      <section className="sticky-actions">
        {savedMeal ? (
          <div className="done">
            <p>식사 기록에 저장했어요. 다 먹은 뒤 만족도를 남겨 주세요.</p>
            <Link className="btn primary block" to="/history">식사 기록 보기</Link>
          </div>
        ) : (
          <>
            <button className="btn ghost" disabled title="실제 장소 API 연동 후 제공돼요">길찾기 (준비 중)</button>
            <button className="btn primary" onClick={recordMeal} disabled={saving || !selectedMenuId}>
              {saving ? '저장 중…' : '여기서 먹을게요'}
            </button>
          </>
        )}
      </section>
    </div>
  );
}
