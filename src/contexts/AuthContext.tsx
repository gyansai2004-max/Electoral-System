import React, { createContext, useContext, useState, useCallback } from "react";
import { User, UserRole } from "@/types";
import { mockUsers } from "@/data/mockData";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  register: (data: { name: string; email: string; password: string; constituency: string }) => Promise<{ success: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem("gov_vote_user");
    return stored ? JSON.parse(stored) : null;
  });

  const login = useCallback(async (email: string, _password: string) => {
    // Mock authentication - in production this would call the backend
    const found = mockUsers.find((u) => u.email === email);
    if (!found) {
      return { success: false, message: "Invalid credentials. Please check your email and password." };
    }
    setUser(found);
    localStorage.setItem("gov_vote_user", JSON.stringify(found));
    return { success: true, message: "Login successful" };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("gov_vote_user");
  }, []);

  const register = useCallback(async (data: { name: string; email: string; password: string; constituency: string }) => {
    // Mock registration
    const newUser: User = {
      id: `v${Date.now()}`,
      name: data.name,
      email: data.email,
      role: "voter",
      verified: false,
      constituency: data.constituency,
      hasVoted: false,
      createdAt: new Date().toISOString(),
    };
    setUser(newUser);
    localStorage.setItem("gov_vote_user", JSON.stringify(newUser));
    return { success: true, message: "Registration successful. Pending verification by BLO." };
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
