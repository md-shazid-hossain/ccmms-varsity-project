"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/api";
import { ccmmsApi } from "@/lib/redux/api";
import { setSession, type UserRole } from "@/lib/redux/auth-slice";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";

export type { UserRole, SessionUser } from "@/lib/redux/auth-slice";

export function roleHomePath(role: UserRole) {
  if (role === "ADMIN") return "/admin";
  if (role === "TECHNICIAN") return "/technician";
  return "/user";
}

// Restore the existing localStorage-backed session once on the client.
export function AuthProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = getToken();
    if (!token) {
      dispatch(setSession(null));
      return;
    }
    const request = dispatch(ccmmsApi.endpoints.getMe.initiate(undefined, { subscribe: false, forceRefetch: true }));
    request.unwrap().then((user) => {
      if (getToken() === token) dispatch(setSession(user));
    }).catch(() => {
      if (getToken() === token) {
        localStorage.removeItem("ccmms_token");
        dispatch(ccmmsApi.util.resetApiState());
        dispatch(setSession(null));
      }
    });
  }, [dispatch]);
  return <>{children}</>;
}

// Keep the existing public hook API, now backed by Redux instead of Context.
export function useAuth() {
  const { user, loading } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const router = useRouter();

  async function login(email: string, password: string) {
    const result = await dispatch(ccmmsApi.endpoints.login.initiate({ email, password }, { track: false })).unwrap();
    localStorage.setItem("ccmms_token", result.accessToken);
    dispatch(ccmmsApi.util.resetApiState());
    dispatch(setSession(result.user));
    router.replace(roleHomePath(result.user.role));
  }

  async function logout() {
    try {
      await dispatch(ccmmsApi.endpoints.logout.initiate(undefined, { track: false })).unwrap();
    } catch {
      // Still clear the local session if it has already expired.
    }
    localStorage.removeItem("ccmms_token");
    dispatch(setSession(null));
    dispatch(ccmmsApi.util.resetApiState());
    router.replace("/login");
  }
  return { user, loading, login, logout };
}
