import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import {
  attachNativeOAuthListener,
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
  signOutAccount,
} from '../lib/auth.js';

export function useAuth(onNotify) {
  const [session, setSession] = useState(null);
  const [authBusy, setAuthBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) setSession(data?.session || null);
      })
      .catch(() => {});

    const { data: sub } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      setSession(nextSession || null);
      if (event === 'SIGNED_IN') onNotify?.('Signed in & synced');
      if (event === 'SIGNED_OUT') onNotify?.('Signed out');
    });

    const detachNative = attachNativeOAuthListener(({ error }) => {
      if (error) onNotify?.(`Sign-in failed: ${error.message}`);
    });

    return () => {
      active = false;
      sub?.subscription?.unsubscribe();
      detachNative();
    };
  }, [onNotify]);

  const handleEmailSignIn = useCallback(async (email, password) => {
    setAuthBusy(true);
    try {
      await signInWithEmail(email, password);
      return { ok: true, message: '' };
    } catch (err) {
      return { ok: false, message: err?.message || 'Sign-in failed' };
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleEmailSignUp = useCallback(async (email, password) => {
    setAuthBusy(true);
    try {
      const data = await signUpWithEmail(email, password);
      if (data?.session) return { ok: true, message: 'Account created!' };
      return { ok: true, message: 'Account created! Check your email to confirm, then sign in.' };
    } catch (err) {
      return { ok: false, message: err?.message || 'Could not create account' };
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleGoogleSignIn = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signInWithGoogle();
      return { ok: true, message: '' };
    } catch (err) {
      return { ok: false, message: err?.message || 'Google sign-in unavailable' };
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signOutAccount();
    } finally {
      setAuthBusy(false);
    }
  }, []);

  return {
    user: session?.user || null,
    authBusy,
    isConfigured: isSupabaseConfigured,
    signInWithEmail: handleEmailSignIn,
    signUpWithEmail: handleEmailSignUp,
    signInWithGoogle: handleGoogleSignIn,
    signOut: handleSignOut,
  };
}
