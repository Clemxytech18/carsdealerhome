import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { fallbackCars, type Car } from './data';
type Context = {
  cars: Car[];
  loading: boolean;
  dataError: string;
  user: User | null;
  authLoading: boolean;
  admin: boolean;
  saved: string[];
  toggleSaved: (id: string) => void;
  refresh: () => Promise<void>;
  toast: (s: string) => void;
};
const AppContext = createContext<Context>(null!);
export function Provider({ children }: { children: ReactNode }) {
  const [cars, setCars] = useState<Car[]>(fallbackCars),
    [loading, setLoading] = useState(!!supabase),
    [dataError, setDataError] = useState(''),
    [user, setUser] = useState<User | null>(null),
    [authLoading, setAuthLoading] = useState(!!supabase),
    [admin, setAdmin] = useState(false),
    [message, setMessage] = useState('');
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const data = JSON.parse(localStorage.getItem('cdh-saved') || '[]');
      return Array.isArray(data) ? data.filter((x: unknown) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });
  const refresh = async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .order('created_at', { ascending: false })
      .retry(false);
    if (error) {
      setDataError(
        'Live inventory is unavailable. Showing the uploaded vehicle catalogue; confirm current availability with the dealer.',
      );
      setCars(fallbackCars);
    } else {
      setCars(data || []);
      setDataError('');
    }
    setLoading(false);
  };
  useEffect(() => {
    refresh();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
      setAuthLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      setAuthLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    setAdmin(false);
    if (user && supabase) supabase.rpc('is_admin').then(({ data }) => setAdmin(data === true));
  }, [user]);
  useEffect(() => {
    localStorage.setItem('cdh-saved', JSON.stringify(saved));
  }, [saved]);
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => setMessage(''), 4500);
      return () => clearTimeout(t);
    }
  }, [message]);
  function toggleSaved(id: string) {
    setSaved((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));
  }
  return (
    <AppContext.Provider
      value={{
        cars,
        loading,
        dataError,
        user,
        authLoading,
        admin,
        saved,
        toggleSaved,
        refresh,
        toast: setMessage,
      }}
    >
      {children}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </AppContext.Provider>
  );
}
export const useApp = () => useContext(AppContext);
