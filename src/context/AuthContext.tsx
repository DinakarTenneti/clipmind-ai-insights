import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { apiClient } from "@/lib/api-client";

export type RoleType = "ADMINISTRATOR" | "CONTENT_CREATOR" | "EDUCATOR" | "LEARNER" | "admin" | "creator" | "content_creator" | "educator" | "learner";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: RoleType;
  bio?: string;
  preferred_language?: string;
  avatar_url?: string;
  is_active?: boolean;
}

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  role: RoleType;
  isLoading: boolean;
  login: (token: string, user: UserProfile) => void;
  logout: () => void;
  switchRole: (newRole: string) => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  hasRole: (allowedRoles: string[]) => boolean;
  isRole: (targetRole: string) => boolean;
  refreshUser: () => Promise<void>;
}

const getItem = (key: string): string | null => {
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  return null;
};

const setItem = (key: string, value: string): void => {
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  }
};

const removeItem = (key: string): void => {
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      localStorage.removeItem(key);
    } catch {}
  }
};

export function normalizeRole(roleStr: string | null | undefined): RoleType {
  if (!roleStr) return "ADMINISTRATOR";
  const upper = roleStr.trim().toUpperCase().replace(/\s+/g, "_");
  if (upper.includes("ADMIN")) return "ADMINISTRATOR";
  if (upper.includes("CREATOR")) return "CONTENT_CREATOR";
  if (upper.includes("EDUCATOR")) return "EDUCATOR";
  if (upper.includes("LEARNER")) return "LEARNER";
  return "ADMINISTRATOR";
}

const getInitialRole = (): RoleType => {
  const savedRole = getItem("clipmind_active_role") || getItem("user_role");
  if (savedRole) {
    return normalizeRole(savedRole);
  }
  return "ADMINISTRATOR";
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getItem("token"));
  const [activeRole, setActiveRole] = useState<RoleType>(getInitialRole);
  const [user, setUser] = useState<UserProfile | null>(() => {
    const savedEmail = getItem("user_email") || "admin@clipmind.ai";
    const savedRole = getInitialRole();
    const savedName = getItem("user_name") || (savedEmail ? savedEmail.split("@")[0] : "Admin");
    return {
      id: getItem("user_id") || "admin-user-id",
      email: savedEmail,
      full_name: savedName,
      role: savedRole,
    };
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchCurrentUser = async () => {
    if (!token) {
      setIsLoading(false);
      return;
    }
    try {
      const res = await apiClient.get("/auth/me");
      const savedOverrideRole = getItem("clipmind_active_role") || getItem("user_role");
      const normalizedRole = savedOverrideRole ? normalizeRole(savedOverrideRole) : normalizeRole(res.data.role);

      const uProfile: UserProfile = {
        id: res.data.id || "admin-user-id",
        email: res.data.email || "admin@clipmind.ai",
        full_name: res.data.full_name || res.data.email?.split("@")[0] || "Admin",
        role: normalizedRole,
        is_active: res.data.is_active,
      };
      setUser(uProfile);
      setActiveRole(normalizedRole);
      setItem("user_email", uProfile.email);
      setItem("user_role", normalizedRole);
      setItem("clipmind_active_role", normalizedRole);
      setItem("user_id", uProfile.id);
      setItem("user_name", uProfile.full_name);
    } catch (err) {
      console.warn("Auth token validation fallback:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    }
  }, [token]);

  const login = (newToken: string, uObj: UserProfile) => {
    const normRole = normalizeRole(uObj.role);
    setToken(newToken);
    setUser({ ...uObj, role: normRole });
    setActiveRole(normRole);
    setItem("token", newToken);
    setItem("user_email", uObj.email);
    setItem("user_role", normRole);
    setItem("clipmind_active_role", normRole);
    setItem("user_id", uObj.id);
    setItem("user_name", uObj.full_name);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setActiveRole("ADMINISTRATOR");
    removeItem("token");
    removeItem("user_email");
    removeItem("user_role");
    removeItem("clipmind_active_role");
    removeItem("user_id");
    removeItem("user_name");
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  };

  const switchRole = async (newRole: string) => {
    const norm = normalizeRole(newRole);
    setActiveRole(norm);
    setItem("clipmind_active_role", norm);
    setItem("user_role", norm);
    setUser((prev) =>
      prev
        ? { ...prev, role: norm }
        : {
            id: getItem("user_id") || "admin-user-id",
            email: getItem("user_email") || "admin@clipmind.ai",
            full_name: getItem("user_name") || "Admin",
            role: norm,
          }
    );
    try {
      const res = await apiClient.put("/users/profile/role", { role: norm });
      if (res.data?.access_token) {
        setToken(res.data.access_token);
        setItem("token", res.data.access_token);
      }
    } catch (err) {
      console.warn("Backend role sync warning:", err);
    }
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (user) {
      const updated = { ...user, ...data };
      setUser(updated);
      if (data.full_name) setItem("user_name", data.full_name);
    }
    try {
      await apiClient.put("/users/profile", data);
    } catch (err) {
      console.warn("Profile update sync warning:", err);
    }
  };

  const hasRole = (allowedRoles: string[]): boolean => {
    const current = (activeRole || getItem("clipmind_active_role") || "ADMINISTRATOR").toUpperCase();
    if (current.includes("ADMIN")) {
      return true; // Administrator has full system access to all routes
    }
    const normalizedAllowed = allowedRoles.map((r) => r.toUpperCase().replace(/\s+/g, "_"));
    if (current.includes("CREATOR") && normalizedAllowed.some((r) => r.includes("CREATOR"))) {
      return true;
    }
    return normalizedAllowed.includes(current);
  };

  const isRole = (targetRole: string): boolean => {
    const current = (activeRole || getItem("clipmind_active_role") || "ADMINISTRATOR").toUpperCase();
    const target = targetRole.toUpperCase().replace(/\s+/g, "_");
    if (current.includes("ADMIN") && target.includes("ADMIN")) return true;
    if (current.includes("CREATOR") && target.includes("CREATOR")) return true;
    return current === target;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role: activeRole,
        isLoading,
        login,
        logout,
        switchRole,
        updateProfile,
        hasRole,
        isRole,
        refreshUser: fetchCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
