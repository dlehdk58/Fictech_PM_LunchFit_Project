import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, ApiError } from './api.js';

const STORAGE_KEY = 'lunchfit.userId';
const AppContext = createContext(null);

/**
 * 로그인 기능이 생기기 전까지는 기기별 사용자 ID 를 localStorage 에 둔다.
 * 결제·로그인을 붙일 때 이 Provider 만 바꾸면 된다.
 */
export function AppProvider({ children }) {
  const [meta, setMeta] = useState(null);
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const m = await api.meta();
        setMeta(m);
        const id = localStorage.getItem(STORAGE_KEY);
        if (id) {
          try {
            setUser(await api.getUser(id));
          } catch (e) {
            if (e instanceof ApiError && e.status === 404) localStorage.removeItem(STORAGE_KEY);
            else throw e;
          }
        }
        setStatus('ready');
      } catch (e) {
        setError('서버에 연결할 수 없어요. 서버가 실행 중인지 확인해 주세요.');
        setStatus('error');
      }
    })();
  }, []);

  const signUp = useCallback(async (profile) => {
    const created = await api.createUser(profile);
    localStorage.setItem(STORAGE_KEY, created.id);
    setUser(created);
    return created;
  }, []);

  const saveProfile = useCallback(async (profile) => {
    const updated = await api.updateProfile(user.id, profile);
    setUser(updated);
    return updated;
  }, [user]);

  const refreshUser = useCallback(async () => {
    if (user) setUser(await api.getUser(user.id));
  }, [user]);

  const resetUser = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  return (
    <AppContext.Provider value={{ meta, user, status, error, signUp, saveProfile, refreshUser, resetUser }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
