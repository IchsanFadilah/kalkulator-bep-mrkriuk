import { Redis } from "@upstash/redis";

/**
 * Client Redis (Vercel Marketplace / Upstash).
 * Env yang didukung:
 * - UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (standar Upstash)
 * - KV_REST_API_URL + KV_REST_API_TOKEN (legacy Vercel KV / auto-mapped)
 */

export const KV_KEYS = {
  presets: "bep:presets",
  investment: "bep:investment",
} as const;

/** Fallback in-memory untuk dev lokal tanpa Redis */
const memory = new Map<string, unknown>();

function hasRedisEnv(): boolean {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return Boolean(url && token);
}

let redis: Redis | null = null;

function getRedis(): Redis | null {
  if (!hasRedisEnv()) return null;
  if (!redis) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL!,
      token:
        process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN!,
    });
  }
  return redis;
}

export function isKvConfigured(): boolean {
  return hasRedisEnv();
}

export async function kvGet<T>(key: string): Promise<T | null> {
  const client = getRedis();
  if (!client) {
    const v = memory.get(key);
    return (v as T) ?? null;
  }
  try {
    const value = await client.get<T>(key);
    return value ?? null;
  } catch (e) {
    console.error("[kv] get failed", key, e);
    return null;
  }
}

export async function kvSet<T>(key: string, value: T): Promise<boolean> {
  const client = getRedis();
  if (!client) {
    memory.set(key, value);
    return true;
  }
  try {
    await client.set(key, value);
    return true;
  } catch (e) {
    console.error("[kv] set failed", key, e);
    return false;
  }
}
