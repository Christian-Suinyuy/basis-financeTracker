import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import { supabase } from './supabase';
import { logAuth } from '@/utils/logger';

// Lets `WebBrowser.openAuthSessionAsync` finish the OAuth redirect when returning to the app.
WebBrowser.maybeCompleteAuthSession();

function parseOAuthRedirect(url: string): {
  code: string | null;
  access_token: string | null;
  refresh_token: string | null;
} {
  try {
    const parsed = new URL(url);
    let code = parsed.searchParams.get('code');
    let access = parsed.searchParams.get('access_token');
    let refresh = parsed.searchParams.get('refresh_token');
    if (!access && url.includes('#')) {
      const hash = url.split('#')[1];
      const params = new URLSearchParams(hash);
      code = code ?? params.get('code');
      access = params.get('access_token');
      refresh = params.get('refresh_token');
    }
    return { code, access_token: access, refresh_token: refresh };
  } catch {
    return { code: null, access_token: null, refresh_token: null };
  }
}

export const authService = {
  async signUpWithEmail(email: string, password: string, displayName: string) {
    logAuth('authService', 'signUpWithEmail start', { email });
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
      },
    });
    if (error) {
      logAuth('authService', 'signUpWithEmail error', error);
      throw error;
    }

    if (data.user) {
      const { error: profileError } = await supabase.from('users').insert({
        id: data.user.id,
        display_name: displayName,
        currency_code: 'XAF',
      });
      if (profileError) {
        logAuth('authService', 'user profile insert error', profileError);
        throw profileError;
      }
    }
    logAuth('authService', 'signUpWithEmail success', {
      userId: data.user?.id,
    });
    return data;
  },

  async signInWithEmail(email: string, password: string) {
    logAuth('authService', 'signInWithEmail start', { email });
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      logAuth('authService', 'signInWithEmail error', error);
      throw error;
    }
    logAuth('authService', 'signInWithEmail success', {
      userId: data.user?.id,
    });
    return data;
  },

  /**
   * Google via Supabase OAuth inside an in-app browser session.
   * `prompt=select_account` asks Google to show the account chooser when applicable.
   */
  async signInWithGoogleInApp(): Promise<{ cancelled: boolean }> {
    const redirectUri = AuthSession.makeRedirectUri({
      scheme: 'basis',
      path: 'auth/callback',
    });
    logAuth('authService', 'signInWithGoogleInApp start', { redirectUri });

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUri,
        skipBrowserRedirect: true,
        queryParams: { prompt: 'select_account' },
      },
    });
    if (error) {
      logAuth('authService', 'signInWithOAuth error', error);
      throw error;
    }
    if (!data.url) {
      logAuth('authService', 'signInWithOAuth missing url', data);
      throw new Error('No OAuth URL returned');
    }

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUri);
    logAuth('authService', 'openAuthSessionAsync result', {
      type: result.type,
    });

    if (result.type !== 'success' || !('url' in result) || !result.url) {
      return { cancelled: true };
    }

    const { code, access_token, refresh_token } = parseOAuthRedirect(
      result.url
    );
    if (code) {
      const { error: sessionError } =
        await supabase.auth.exchangeCodeForSession(code);
      if (sessionError) {
        logAuth(
          'authService',
          'exchangeCodeForSession after Google error',
          sessionError
        );
        throw sessionError;
      }
      logAuth('authService', 'Google session established from code');
    } else if (access_token && refresh_token) {
      const { error: sessionError } = await supabase.auth.setSession({
        access_token,
        refresh_token,
      });
      if (sessionError) {
        logAuth('authService', 'setSession after Google error', sessionError);
        throw sessionError;
      }
      logAuth('authService', 'Google session established');
    } else {
      logAuth('authService', 'Google redirect missing auth params in URL', {
        urlSample: result.url.slice(0, 80),
      });
      throw new Error('Google login did not return a usable callback.');
    }

    return { cancelled: false };
  },

  async resetPassword(email: string) {
    logAuth('authService', 'resetPassword start', { email });
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'basis://auth/reset-password',
    });
    if (error) {
      logAuth('authService', 'resetPassword error', error);
      throw error;
    }
    logAuth('authService', 'resetPassword email dispatched');
  },

  async signOut() {
    logAuth('authService', 'signOut');
    const { error } = await supabase.auth.signOut();
    if (error) {
      logAuth('authService', 'signOut error', error);
      throw error;
    }
  },

  async ensureUserProfile(userId: string, email: string, displayName: string) {
    logAuth('authService', 'ensureUserProfile', { userId });
    const { data } = await supabase
      .from('users')
      .select('id')
      .eq('id', userId)
      .single();

    if (!data) {
      await supabase.from('users').insert({
        id: userId,
        display_name: displayName || email.split('@')[0],
        currency_code: 'XAF',
      });
    }
  },
};
