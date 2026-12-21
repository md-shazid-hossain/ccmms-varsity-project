"use client";

import { useDispatch, useSelector, useStore } from "react-redux";
import type { AppDispatch, AppStore, RootState } from "./store";
import type { UserRole } from "./auth-slice";

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppStore = useStore.withTypes<AppStore>();

// Do not start protected queries until the session is restored and authorized.
export function useCanQuery(...roles: UserRole[]) {
  return useAppSelector(({ auth }) => !auth.loading && !!auth.user &&
    (roles.length === 0 || roles.includes(auth.user.role)));
}
