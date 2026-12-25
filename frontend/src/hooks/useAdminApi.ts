"use client";

import { useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { VaaniApi } from "@/lib/api";

/** Thin wrapper that attaches the fresh Firebase ID token to admin API calls. */
export function useAdminApi() {
  const { getIdToken } = useAuth();

  const get = useCallback(
    async <T,>(path: string, params?: Record<string, string | number>): Promise<T> => {
      const token = await getIdToken();
      if (!token) throw new Error("Session expired. Please sign in again.");
      return (await VaaniApi.adminGet(token, path, params)) as T;
    },
    [getIdToken]
  );

  const mutate = useCallback(
    async <T,>(
      method: "POST" | "PUT" | "PATCH" | "DELETE",
      path: string,
      body?: unknown
    ): Promise<T> => {
      const token = await getIdToken();
      if (!token) throw new Error("Session expired. Please sign in again.");
      return (await VaaniApi.adminMutate(token, method, path, body)) as T;
    },
    [getIdToken]
  );

  return { get, mutate };
}

export function adminErrorText(err: unknown): string {
  return err instanceof Error ? err.message : "Request failed. Please try again.";
}
