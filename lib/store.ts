import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Tiny JSON key/value store with three interchangeable backends:
 *
 * 1. Cloudflare D1 (`DB` binding) — used automatically on Freebuff Sites /
 *    Workers. No secrets to configure.
 * 2. Upstash Redis over REST — used on Vercel/Netlify when
 *    UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN are set.
 * 3. A local file in `.data/` — development only.
 *
 * The rest of the app only calls readKey/writeKey and never talks to a host API.
 */

type D1Statement = {
  bind: (...values: unknown[]) => D1Statement;
  first: <T = unknown>() => Promise<T | null>;
  run: () => Promise<unknown>;
};

type D1Like = {
  prepare: (sql: string) => D1Statement;
};

const REST_URL = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/+$/, "");
const REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const remoteStore = Boolean(REST_URL && REST_TOKEN);

const DATA_DIR = path.join(process.cwd(), ".data");
const serverless = Boolean(process.env.VERCEL || process.env.NETLIFY);

let d1Ready: Promise<D1Like | null> | null = null;

/** Resolve the D1 binding once per isolate, creating the kv table on first use. */
function getD1(): Promise<D1Like | null> {
  if (!d1Ready) {
    d1Ready = (async () => {
      try {
        const { getCloudflareContext } = await import("@opennextjs/cloudflare");
        const ctx = (await getCloudflareContext({ async: true })) as unknown as {
          env?: { DB?: D1Like };
        };
        const db = ctx.env?.DB;
        if (!db || typeof db.prepare !== "function") return null;
        await db
          .prepare("CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
          .run();
        return db;
      } catch {
        return null;
      }
    })();
  }
  return d1Ready;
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

function localFile(key: string) {
  return path.join(DATA_DIR, `${key.replace(/[^a-z0-9_-]/gi, "_")}.json`);
}

export async function readKey<T>(key: string, fallback: T): Promise<T> {
  const db = await getD1();
  if (db) {
    const row = await db
      .prepare("SELECT value FROM kv WHERE key = ?1")
      .bind(key)
      .first<{ value: string }>();
    if (!row?.value) return fallback;
    try {
      return JSON.parse(row.value) as T;
    } catch {
      return fallback;
    }
  }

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

  const db = await getD1();
  if (db) {
    await db
      .prepare(
        "INSERT INTO kv (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      )
      .bind(key, json)
      .run();
    return;
  }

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
