import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext.jsx';
import ProfileForm from '../components/ProfileForm.jsx';

export default function Profile() {
  const { user, saveProfile, resetUser } = useApp();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const { categoryAffinity, ...profile } = user.profile;

  return (
    <div>
      <header className="page-head">
        <h1>내 정보</h1>
        <p className="muted">바꾼 내용은 다음 추천부터 반영돼요.</p>
      </header>

      <ProfileForm
        initial={profile}
        submitLabel="저장하기"
        onSubmit={async (p) => {
          await saveProfile(p);
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        }}
      />
      {saved && <p className="toast" role="status">저장했어요</p>}

      <button
        className="btn ghost block mt"
        onClick={() => {
          if (confirm('이 기기의 사용자 정보를 초기화할까요? 처음부터 다시 설정하게 돼요.')) {
            resetUser();
            navigate('/onboarding');
          }
        }}
      >
        처음부터 다시 설정하기
      </button>
    </div>
  );
}
