import { ApiError } from "@/lib/api";
import type { AssetStatus } from "@/lib/types";

export function friendlyError(error: unknown) {
  if (error instanceof ApiError) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

export function formatDate(value: string) {
  if (!value) {
    return "Unspecified";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function statusBadgeVariant(status: AssetStatus) {
  if (status === "AVAILABLE") {
    return "success";
  }

  if (status === "MAINTENANCE") {
    return "warning";
  }

  if (status === "RETIRED") {
    return "neutral";
  }

  return "secondary";
}
