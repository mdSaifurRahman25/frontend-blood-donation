"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { apiFetch, setStoredToken } from "@/lib/api";
import type { ApiResponse, BloodGroup, User } from "@/types";

export interface RegisterPayload {
  name: string;
  email: string;
  phone?: string;
  password: string;
  avatar: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
}

interface AuthResponseData {
  user: User;
  token: string;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  loginWithMobileOtp: (phone: string, code: string) => Promise<User>;
  loginWithToken: (token: string, user?: User) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiFetch<ApiResponse<{ user: User }>>("/api/auth/me");
      setUser(res.data.user);
    } catch {
      setUser(null);
      setStoredToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function hydrateSession() {
      try {
        const res = await apiFetch<ApiResponse<{ user: User }>>("/api/auth/me");
        if (active) setUser(res.data.user);
      } catch {
        if (active) {
          setUser(null);
          setStoredToken(null);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void hydrateSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiFetch<ApiResponse<AuthResponseData>>(
      "/api/auth/login",
      {
        method: "POST",
        auth: false,
        body: JSON.stringify({ email, password }),
      }
    );
    setStoredToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const loginWithMobileOtp = useCallback(
    async (phone: string, code: string) => {
      const res = await apiFetch<ApiResponse<AuthResponseData>>(
        "/api/auth/login-otp",
        {
          method: "POST",
          auth: false,
          body: JSON.stringify({ phone, code }),
        }
      );
      setStoredToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    },
    []
  );

  const loginWithToken = useCallback(
    async (token: string, knownUser?: User) => {
      setStoredToken(token);
      if (knownUser) {
        setUser(knownUser);
        setIsLoading(false);
        return;
      }
      await refreshUser();
    },
    [refreshUser]
  );

  const register = useCallback(async (payload: RegisterPayload) => {
    const res = await apiFetch<ApiResponse<AuthResponseData>>(
      "/api/auth/register",
      {
        method: "POST",
        auth: false,
        body: JSON.stringify(payload),
      }
    );
    setStoredToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore logout network errors and still clear local auth state
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        loginWithMobileOtp,
        loginWithToken,
        register,
        logout,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
