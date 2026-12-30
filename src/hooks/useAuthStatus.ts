"use client";
import { useEffect, useState } from "react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export type AuthNavState = "guest" | "signed_in" | "registered";

const TEAM_REGISTERED_EVENT = "algorix-team-registered";

export function notifyTeamRegistered() {
  window.dispatchEvent(new Event(TEAM_REGISTERED_EVENT));
}

/**
 * Lightweight shared hook keeping Header, Hero, and CTA labels synced with live Supabase auth state:
 * - "guest"      -> Register
 * - "signed_in"  -> Finish Entry
 * - "registered" -> My Passes
 */
export function useAuthStatus(): AuthNavState {
  const [state, setState] = useState<AuthNavState>("guest");

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const sb = getSupabaseClient();
    if (!sb) return;
    let active = true;

    const checkUser = async (uid: string | undefined) => {
      if (!uid) { if (active) setState("guest"); return; }
      const { data, error } = await sb.rpc("get_my_team");
      if (!active) return;
      if (error) { setState("signed_in"); return; }
      setState(data ? "registered" : "signed_in");
    };

    sb.auth.getSession().then(({ data }) => checkUser(data.session?.user?.id));
    const { data: sub } = sb.auth.onAuthStateChange((_ev, session) => checkUser(session?.user?.id));
    const onRegistered = () => {
      if (active) setState("registered");
    };
    window.addEventListener(TEAM_REGISTERED_EVENT, onRegistered);

    return () => {
      active = false;
      sub.subscription.unsubscribe();
      window.removeEventListener(TEAM_REGISTERED_EVENT, onRegistered);
    };
  }, []);

  return state;
}
