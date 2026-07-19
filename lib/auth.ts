"use client";

import type { Role } from "@/lib/types";

const TOKEN_COOKIE = "asset_management_token";
const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 8;

type JwtPayload = {
  exp?: number;
  role?: Role;
  name?: string;
  email?: string;
  user?: {
    role?: Role;
    name?: string;
    email?: string;
  };
  [key: string]: unknown;
};

export type Session = {
  token: string;
  role: Role;
  name?: string;
  email?: string;
};

function isRole(value: unknown): value is Role {
  return value === "ADMIN" || value === "MANAGER" || value === "USER";
}

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    "=",
  );

  return atob(padded);
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const [, payload] = token.split(".");
    if (!payload) {
      return null;
    }

    return JSON.parse(decodeBase64Url(payload)) as JwtPayload;
  } catch {
    return null;
  }
}

function getCookie(name: string) {
  if (typeof window === "undefined") {
    return null;
  }

  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${name}=`));

  return cookie ? decodeURIComponent(cookie.split("=")[1]) : null;
}

export function getStoredToken() {
  return getCookie(TOKEN_COOKIE);
}

export function storeToken(token: string) {
  document.cookie = `${TOKEN_COOKIE}=${encodeURIComponent(
    token,
  )}; Max-Age=${TOKEN_MAX_AGE_SECONDS}; Path=/; SameSite=Lax`;
}

export function clearToken() {
  if (typeof window !== "undefined") {
    document.cookie = `${TOKEN_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`;
  }
}

export function getSessionFromToken(token: string): Session | null {
  const payload = decodeJwt(token);

  if (payload?.exp && payload.exp * 1000 <= Date.now()) {
    clearToken();
    return null;
  }

  const roleCandidate = payload?.role ?? payload?.user?.role;
  const role = isRole(roleCandidate) ? roleCandidate : "USER";

  return {
    token,
    role,
    name: payload?.name ?? payload?.user?.name,
    email: payload?.email ?? payload?.user?.email,
  };
}

export function getSession() {
  const token = getStoredToken();
  return token ? getSessionFromToken(token) : null;
}

export function canCreateOrUpdate(role: Role) {
  return role === "ADMIN" || role === "MANAGER";
}

export function canDeleteAssets(role: Role) {
  return role === "ADMIN";
}

export function canManageUsers(role: Role) {
  return role === "ADMIN";
}
