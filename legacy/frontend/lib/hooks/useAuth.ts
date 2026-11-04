"use client";

import { useEffect, useState, useMemo } from "react";
import { createClient } from "@/lib/supabase";
import type { Session, User } from "@supabase/supabase-js";

/**
 * Client-side auth hook. Provides the current session, user, and
 * pre-built Authorization headers for backend API calls.
 */
export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    // Hydrate initial session
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    // Listen for auth state changes (login, logout, token refresh)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const authHeaders = useMemo(
    () =>
      (session ? { Authorization: `Bearer ${session.access_token}` } : {}) as Record<string, string>,
    [session]
  );

  const signOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return {
    session,
    user: session?.user as User | undefined,
    authHeaders,
    signOut,
    loading,
  };
}
