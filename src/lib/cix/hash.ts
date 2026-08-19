import { createHash } from "node:crypto";

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function stable(value: unknown): string {
  return JSON.stringify(value, Object.keys(value as object).sort());
}

export function digest(value: unknown): string {
  return sha256(typeof value === "string" ? value : stable(value));
}

export function nid(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`;
}
