import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Tiny JSON key/value store.
 *
 * Local development writes to `.data/<key>.json` so nothing needs configuring.
 * Vercel and Netlify give the app a read-only filesystem, so on those hosts a
 * remote store is required: set UPSTASH_REDIS_REST_URL and
 * UPSTASH_REDIS_REST_TOKEN (free Upstash Redis, works over plain REST from any
 * Node runtime). The rest of the app never talks to a host-specific API.
 */

const REST_URL = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/+$/, "");
const REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

export const remoteStore = Boolean(REST_URL && REST_TOKEN);

const DATA_DIR = path.join(process.cwd(), ".data");
const serverless = Boolean(process.env.VERCEL || process.env.NETLIFY);

function localFile(key: string) {
  return path.join(DATA_DIR, `${key.replace(/[^a-z0-9_-]/gi, "_")}.json`);
}

async function redis(command: (string | number)[]): Promise<unknown> {
  const res = await fetch(REST_URL as string, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REST_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as {
    result?: unknown;
    error?: string;
  };
  if (!res.ok || data.error) {
    throw new Error(`Storage request failed: ${data.error ?? res.status}`);
  }
  return data.result;
}

export async function readKey<T>(key: string, fallback: T): Promise<T> {
  if (remoteStore) {
    const raw = await redis(["GET", key]);
    if (typeof raw !== "string" || raw.length === 0) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  try {
    const raw = await fs.readFile(localFile(key), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeKey<T>(key: string, value: T): Promise<void> {
  const json = JSON.stringify(value);

  if (remoteStore) {
    await redis(["SET", key, json]);
    return;
  }

  if (serverless) {
    throw new Error(
      "No persistent store configured. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN on the deployment.",
    );
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  const file = localFile(key);
  const tmp = `${file}.tmp`;
  await fs.writeFile(tmp, json, "utf8");
  await fs.rename(tmp, file);
}
