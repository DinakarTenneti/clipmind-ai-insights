import React, { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";

interface RoleGuardProps {
  allowedRoles: string[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function RoleGuard({ allowedRoles, children, fallback = null }: RoleGuardProps) {
  const { hasRole, role } = useAuth();

  const savedRole = (typeof window !== "undefined" ? (localStorage.getItem("clipmind_active_role") || localStorage.getItem("user_role")) : "") || "";
  const currentRoleUpper = (role || savedRole || "ADMINISTRATOR").toUpperCase();
  const isAdmin = currentRoleUpper.includes("ADMIN") || hasRole(allowedRoles);

  if (allowedRoles.some((r) => r.toUpperCase().includes("ADMIN")) && isAdmin) {
    return <>{children}</>;
  }

  if (!hasRole(allowedRoles) && !isAdmin) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
