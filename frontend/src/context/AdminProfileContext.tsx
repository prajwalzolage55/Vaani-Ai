"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ApiError, VaaniApi } from "@/lib/api";

interface AdminProfileContextValue {
  role: "user" | "admin";
  isSuspended: boolean;
  loaded: boolean;
  refresh: () => Promise<void>;
}

interface RoleState {
  uid: string;
  role: "user" | "admin";
  isSuspended: boolean;
}

const AdminProfileContext = createContext<AdminProfileContextValue | null>(null);

/**
 * Reads the server-issued, read-only role & suspension flags from GET /api/profile.
 * Fails closed: any error leaves the user as a regular user. The backend remains
 * the sole authority for admin access on every /api/admin/* request.
 */
export function AdminProfileProvider({ children }: { children: React.ReactNode }) {
  const { user, getIdToken } = useAuth();
  const [state, setState] = useState<RoleState | null>(null);

  const currentUid = user?.uid ?? "";
  const loaded = state !== null && state.uid === currentUid;
  const role = loaded && state?.role === "admin" ? "admin" : "user";
  const isSuspended = loaded ? Boolean(state?.isSuspended) : false;

  const refresh = useCallback(async () => {
    if (!user) {
      setState({ uid: "", role: "user", isSuspended: false });
      return;
    }
    try {
      const token = await getIdToken();
      if (!token) return;
      const data = await VaaniApi.getProfile(token);
      setState({
        uid: user.uid,
        role: data?.profile?.role === "admin" ? "admin" : "user",
        isSuspended: Boolean(data?.profile?.is_suspended),
      });
    } catch (err) {
      setState({
        uid: user.uid,
        role: "user",
        isSuspended: err instanceof ApiError && err.code === "ACCOUNT_SUSPENDED",
      });
    }
  }, [user, getIdToken]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void refresh();
    }, 0);
    return () => clearTimeout(timer);
  }, [refresh]);

  return (
    <AdminProfileContext.Provider value={{ role, isSuspended, loaded, refresh }}>
      {children}
    </AdminProfileContext.Provider>
  );
}

export function useAdminProfile() {
  const ctx = useContext(AdminProfileContext);
  if (!ctx) {
    throw new Error("useAdminProfile must be used inside AdminProfileProvider");
  }
  return ctx;
}
