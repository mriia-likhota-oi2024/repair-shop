import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { api } from '../lib/api.js';

const AuthContext = createContext(null);

/**
 * Стан авторизації: сесія Supabase + профіль із роллю (client / master) з нашого API.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (s) => {
    if (!s) { setProfile(null); return; }
    try {
      setProfile(await api.me());
    } catch {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      await loadProfile(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      // запит у API виконуємо поза колбеком, щоб не блокувати Supabase
      setTimeout(() => loadProfile(s), 0);
    });
    return () => sub.subscription.unsubscribe();
  }, [loadProfile]);

  const value = useMemo(() => ({
    session,
    user: profile,
    isMaster: profile?.role === 'master',
    loading,
    async signIn(email, password) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(translateAuthError(error.message));
    },
    async signUp({ email, password, fullName, phone }) {
      const { data, error } = await supabase.auth.signUp({
        email, password, options: { data: { full_name: fullName, phone } },
      });
      if (error) throw new Error(translateAuthError(error.message));
      return { needsConfirmation: !data.session };
    },
    async signOut() {
      await supabase.auth.signOut();
      setProfile(null);
    },
  }), [session, profile, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth потрібно викликати всередині AuthProvider');
  return ctx;
}

function translateAuthError(msg) {
  if (/invalid login credentials/i.test(msg)) return 'Неправильний email або пароль';
  if (/already registered/i.test(msg)) return 'Користувач з таким email уже існує';
  if (/email not confirmed/i.test(msg)) return 'Підтвердіть email за посиланням з листа';
  if (/password should be at least/i.test(msg)) return 'Пароль має містити щонайменше 6 символів';
  return msg;
}
