import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useApp } from './AppContext.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Home from './pages/Home.jsx';
import RestaurantDetail from './pages/RestaurantDetail.jsx';
import History from './pages/History.jsx';
import Profile from './pages/Profile.jsx';

function RequireUser({ children }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/onboarding" replace />;
  return children;
}

function BottomNav() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/onboarding')) return null;
  return (
    <nav className="bottom-nav" aria-label="주요 메뉴">
      <NavLink to="/" end>오늘의 점심</NavLink>
      <NavLink to="/history">식사 기록</NavLink>
      <NavLink to="/profile">내 정보</NavLink>
    </nav>
  );
}

export default function App() {
  const { status, error } = useApp();

  if (status === 'loading') return <div className="shell"><p className="center muted">불러오는 중…</p></div>;
  if (status === 'error') return <div className="shell"><p className="center error-text">{error}</p></div>;

  return (
    <div className="shell">
      <header className="appbar">
        <Link className="wordmark" to="/">LunchFit</Link>
        <span className="appbar-sub">오늘 뭐 먹지?</span>
      </header>
      <main className="page">
        <Routes>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/" element={<RequireUser><Home /></RequireUser>} />
          <Route path="/restaurants/:id" element={<RequireUser><RestaurantDetail /></RequireUser>} />
          <Route path="/history" element={<RequireUser><History /></RequireUser>} />
          <Route path="/profile" element={<RequireUser><Profile /></RequireUser>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <BottomNav />
    </div>
  );
}
