export type Role = "ADMIN" | "MANAGER" | "USER";

export type Category =
  | "HARDWARE"
  | "SOFTWARE"
  | "FURNITURE"
  | "VEHICLES"
  | "INFRASTRUCTURE";

export type AssetStatus =
  | "AVAILABLE"
  | "ASSIGNED"
  | "MAINTENANCE"
  | "RETIRED";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface Asset {
  id: string;
  name: string;
  category: Category;
  serialNumber: string;
  status: AssetStatus;
  purchaseDate: string;
  assignedToId?: string | null;
  assignedTo?: User | null;
}

export type AssetPayload = {
  name: string;
  category: Category;
  serialNumber: string;
  status: AssetStatus;
  purchaseDate: string;
  assignedToId?: string | null;
};

export const roles: Role[] = ["ADMIN", "MANAGER", "USER"];

export const categories: Category[] = [
  "HARDWARE",
  "SOFTWARE",
  "FURNITURE",
  "VEHICLES",
  "INFRASTRUCTURE",
];

export const assetStatuses: AssetStatus[] = [
  "AVAILABLE",
  "ASSIGNED",
  "MAINTENANCE",
  "RETIRED",
];

export function formatEnumLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
