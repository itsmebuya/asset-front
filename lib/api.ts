"use client";

import { clearToken, getStoredToken, storeToken } from "@/lib/auth";
import type { Asset, AssetPayload, Role, User } from "@/lib/types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  auth?: boolean;
};

type LoginResponse = {
  token: string;
};

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function parseError(response: Response) {
  try {
    const data = (await response.json()) as { message?: string; error?: string };
    return data.message ?? data.error ?? response.statusText;
  } catch {
    return response.statusText;
  }
}

function redirectToLogin() {
  if (typeof window !== "undefined") {
    window.location.assign("/login");
  }
}

export async function apiRequest<T>(
  path: string,
  { body, auth = true, headers, ...init }: RequestOptions = {},
): Promise<T> {
  const token = getStoredToken();

  if (auth && !token) {
    redirectToLogin();
    throw new ApiError(401, "Please sign in to continue.");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 401) {
    clearToken();
    redirectToLogin();
    throw new ApiError(401, "Your session expired. Please sign in again.");
  }

  if (response.status === 403) {
    throw new ApiError(403, "Access denied. You do not have permission for this action.");
  }

  if (!response.ok) {
    throw new ApiError(response.status, await parseError(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function login(email: string, password: string) {
  const data = await apiRequest<LoginResponse>("/api/auth/login", {
    method: "POST",
    auth: false,
    body: { email, password },
  });

  storeToken(data.token);
  return data.token;
}

export const assetsApi = {
  list: () => apiRequest<Asset[]>("/api/assets"),
  create: (payload: AssetPayload) =>
    apiRequest<Asset>("/api/assets", { method: "POST", body: payload }),
  update: (id: string, payload: AssetPayload) =>
    apiRequest<Asset>(`/api/assets/${id}`, { method: "PUT", body: payload }),
  delete: (id: string) =>
    apiRequest<void>(`/api/assets/${id}`, { method: "DELETE" }),
};

export const usersApi = {
  list: () => apiRequest<User[]>("/api/users"),
  updateRole: (id: string, role: Role) =>
    apiRequest<User>(`/api/users/${id}/role`, {
      method: "PATCH",
      body: { role },
    }),
  delete: (id: string) =>
    apiRequest<void>(`/api/users/${id}/role`, { method: "DELETE" }),
};
