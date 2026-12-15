import { Navigate, useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import ProfileForm from '../components/ProfileForm.jsx';

export default function Onboarding() {
  const { user, signUp } = useApp();
  const navigate = useNavigate();
  if (user) return <Navigate to="/" replace />;

  return (
    <div>
      <header className="hero">
        <p className="brand">LunchFit</p>
        <h1>매일 하는 점심 고민,<br />조건만 알려주세요.</h1>
        <p className="muted">건강 목표와 취향, 예산을 한 번만 설정하면 회사 근처에서 오늘 먹기 좋은 메뉴를 골라드려요.</p>
      </header>
      <ProfileForm
        submitLabel="시작하기"
        onSubmit={async (profile) => {
          await signUp(profile);
          navigate('/', { replace: true });
        }}
      />
    </div>
  );
}
