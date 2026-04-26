import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { User, UserRole } from "@/types";
import apiClient from "@/lib/apiClient";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  register: (data: { name: string; email: string; password: string; constituency: string }) => Promise<{ success: boolean; message: string }>;
  refreshUser: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("gov_vote_token");
      if (token) {
        try {
          const response = await apiClient.getCurrentUser() as any;
          if (response?.success && response?.user) {
            setUser(response.user as User);
          }
        } catch (error) {
          console.error("Auth check failed:", error);
          localStorage.removeItem("gov_vote_token");
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = useCallback(async (email: string, password: string, constituency?: string) => {
    try {
      const response = await apiClient.login(email, password, constituency) as any;
      if (response?.success && response?.user) {
        setUser(response.user as User);
        return { success: true, message: "Login successful" };
      }
      return { success: false, message: response?.message || "Login failed" };
    } catch (error) {
      return { success: false, message: error instanceof Error ? error.message : "Login failed" };
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    apiClient.clearToken();
  }, []);

  const register = useCallback(async (data: { name: string; email: string; password: string; constituency: string }) => {
    try {
      const response = await apiClient.register(data.name, data.email, data.password, data.constituency) as any;
      if (response?.success) {
        return { success: true, message: "Registration successful. Pending verification by BLO." };
      }
      return { success: false, message: response?.message || "Registration failed" };
    } catch (error) {
      return { success: false, message: error instanceof Error ? error.message : "Registration failed" };
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const response = await apiClient.getCurrentUser() as any;
      if (response?.success && response?.user) {
        setUser(response.user as User);
      }
    } catch (error) {
      console.error("Refresh user failed:", error);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, register, refreshUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
