"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { getFirebaseAuth, googleProvider, isFirebaseConfigured } from "@/lib/firebase";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  configured: boolean;
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>;
  signInEmail: (email: string, password: string) => Promise<User>;
  signUpEmail: (name: string, email: string, password: string) => Promise<User>;
  signInGoogle: () => Promise<{ user?: User; redirected?: boolean }>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  formatAuthError: (err: unknown) => string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function formatFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string; message?: string } | null)?.code || "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password. Please check your details and try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/weak-password":
      return "Password should be at least 6 characters long.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/popup-closed-by-user":
      return "Google sign-in popup was closed before finishing.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google popup. Redirecting to Google sign-in...";
    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase Auth settings. Add it in Firebase Console -> Authentication -> Settings.";
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled yet in Firebase Console -> Authentication -> Sign-in method.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";
    default:
      return (err as { message?: string } | null)?.message || "Authentication failed. Please try again.";
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isFirebaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(configured);

  useEffect(() => {
    if (!configured) {
      return;
    }

    const auth = getFirebaseAuth();
    getRedirectResult(auth).catch((err) => {
      console.warn("Google redirect sign-in error:", err);
    });

    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setUser(fbUser);
      setLoading(false);
    });

    return () => unsub();
  }, [configured]);

  const getIdToken = useCallback(async (forceRefresh = false): Promise<string | null> => {
    if (!configured) return null;
    const auth = getFirebaseAuth();
    const active = auth.currentUser;
    if (!active) return null;
    return await active.getIdToken(forceRefresh);
  }, [configured]);

  const signInEmail = useCallback(async (email: string, password: string) => {
    const auth = getFirebaseAuth();
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  }, []);

  const signUpEmail = useCallback(async (name: string, email: string, password: string) => {
    const auth = getFirebaseAuth();
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
      // Refresh user claims & local React state so backend /api/profile receives displayName right away
      await cred.user.reload();
      await cred.user.getIdToken(true);
      setUser(auth.currentUser);
    }
    return auth.currentUser ?? cred.user;
  }, []);

  const signInGoogle = useCallback(async () => {
    const auth = getFirebaseAuth();
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      return { user: cred.user };
    } catch (err) {
      if ((err as { code?: string })?.code === "auth/popup-blocked") {
        await signInWithRedirect(auth, googleProvider);
        return { redirected: true };
      }
      throw err;
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const auth = getFirebaseAuth();
    await sendPasswordResetEmail(auth, email);
  }, []);

  const logout = useCallback(async () => {
    if (!configured) return;
    const auth = getFirebaseAuth();
    await signOut(auth);
  }, [configured]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        configured,
        getIdToken,
        signInEmail,
        signUpEmail,
        signInGoogle,
        resetPassword,
        logout,
        formatAuthError: formatFirebaseAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
