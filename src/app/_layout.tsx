import { useCallback, useEffect, useState } from 'react';
import {
  Slot,
  useRouter,
  useSegments,
  useNavigationContainerRef,
} from 'expo-router';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store, RootState, AppDispatch } from '@/store/store';
import { setUser, clearUser, setLoading } from '@/store/authSlice';
import { fetchFeatureFlags } from '@/store/featureFlagSlice';
import { supabase } from '@/services/supabase';
import Toast from 'react-native-toast-message';
import { logAuth } from '@/utils/logger';

/**
 * Keeps navigation aligned with Supabase session and loads the user row from `users`.
 */
function AuthGate() {
  const router = useRouter();
  const segments = useSegments();
  const navigationRef = useNavigationContainerRef();
  const [isNavigationReady, setIsNavigationReady] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const { user, isLoading } = useSelector((state: RootState) => state.auth);

  const loadProfile = useCallback(
    async (userId: string, email: string) => {
      let { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (!profile) {
        const { error } = await supabase.from('users').insert({
          id: userId,
          display_name: email.split('@')[0],
          currency_code: 'XAF',
        });
        // 23505 = row already exists: common when getSession + INITIAL_SESSION both run
        // loadProfile, or when RLS hides the row on SELECT but the row is still there.
        if (error && error.code !== '23505') {
          logAuth('AuthGate', 'Could not create user profile row', error);
        }
        const { data: refetched } = await supabase
          .from('users')
          .select('*')
          .eq('id', userId)
          .maybeSingle();
        profile = refetched;
      }

      dispatch(
        setUser({
          id: userId,
          email,
          displayName: profile?.display_name ?? email.split('@')[0],
          avatarUrl: profile?.avatar_url ?? null,
          currencyCode: profile?.currency_code ?? 'XAF',
          isPro: profile?.is_pro ?? false,
        })
      );
      dispatch(fetchFeatureFlags());
    },
    [dispatch]
  );

  useEffect(() => {
    void supabase.auth.getSession().then(({ data: { session } }) => {
      logAuth('AuthGate', 'getSession on startup', { hasSession: !!session });
      if (session?.user) {
        void loadProfile(session.user.id, session.user.email ?? '');
      } else {
        dispatch(clearUser());
        dispatch(setLoading(false));
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      logAuth('AuthGate', 'onAuthStateChange', {
        event,
        hasSession: !!session,
      });

      if (session?.user) {
        await loadProfile(session.user.id, session.user.email ?? '');
      } else {
        dispatch(clearUser());
        dispatch(setLoading(false));
      }
    });

    return () => subscription.unsubscribe();
  }, [dispatch, loadProfile]);

  useEffect(() => {
    if (navigationRef.isReady()) {
      setIsNavigationReady(true);
      return;
    }

    const interval = setInterval(() => {
      if (navigationRef.isReady()) {
        setIsNavigationReady(true);
        clearInterval(interval);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [navigationRef]);

  useEffect(() => {
    if (isLoading) return;
    if (!isNavigationReady) return;
    const inAuthGroup = segments[0] === '(auth)';
    let tabsRedirectTimer: ReturnType<typeof setTimeout> | undefined;

    if (!user && !inAuthGroup) {
      logAuth('AuthGate', 'Redirect to login (no user, outside auth routes)');
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      tabsRedirectTimer = setTimeout(() => {
        logAuth('AuthGate', 'Redirect to app tabs (user signed in)');
        router.replace('/(tabs)');
      }, 100);
    }

    return () => {
      if (tabsRedirectTimer) clearTimeout(tabsRedirectTimer);
    };
  }, [user, isLoading, segments, router, isNavigationReady]);

  return <Slot />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <AuthGate />
        <Toast />
      </Provider>
    </SafeAreaProvider>
  );
}
