"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import api from "@/lib/api";
import { setAccessToken } from "@/lib/auth-token";
import type { User, LoginInput } from "@/types/auth";
import { loginUser, logoutUser, googleLoginUser } from "@/services/auth.service";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (data: LoginInput) => Promise<void>;
  googleLogin: (credential: string) => Promise<User>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const refreshSession = async () => {
      try {
        const response = await api.post("/auth/refresh");
        const { user, accessToken } = response.data.data;

        setAccessToken(accessToken);
        setUser(user);
      } catch {
        setAccessToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    refreshSession();
  }, []);

  const login = async (data: LoginInput) => {
    const response = await loginUser(data);

    setAccessToken(response.data.accessToken);
    setUser(response.data.user);
  };

    const googleLogin = async (credential: string): Promise<User> => {
        const response = await googleLoginUser(credential);

        setAccessToken(response.data.accessToken);
        setUser(response.data.user);

        return response.data.user;
    };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, googleLogin, logout, }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}