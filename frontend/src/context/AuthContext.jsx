"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  authApi,
  clearStoredAuth,
  getStoredTokens,
  setStoredTokens,
} from "@/services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const tokens = getStoredTokens();

    if (!tokens?.access) {
      Promise.resolve().then(() => {
        if (active) {
          setUser(null);
          setLoading(false);
        }
      });
      return () => {
        active = false;
      };
    }

    authApi
      .me()
      .then((profile) => {
        if (!active) return;
        setUser(profile);
        setStoredTokens(tokens, profile);
      })
      .catch(() => {
        if (!active) return;
        clearStoredAuth();
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith("/login")
      ) {
        router.replace("/login");
      }
    };
    window.addEventListener("cims-auth-expired", onExpired);
    return () => window.removeEventListener("cims-auth-expired", onExpired);
  }, [router]);

  const login = async (username, password) => {
    const data = await authApi.login(username, password);
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
    router.push("/login");
  };

  const refreshUser = async () => {
    const profile = await authApi.me();
    setUser(profile);
    const tokens = getStoredTokens();
    if (tokens) setStoredTokens(tokens, profile);
    return profile;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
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
