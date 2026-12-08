import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  adminConfigured,
  adminCookieOptions,
  sessionToken,
  verifyPassword,
} from "@/lib/admin";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if (!adminConfigured()) {
    return Response.json(
      {
        error:
          "The organizer password is not set. Add ADMIN_PASSWORD to the deployment's environment variables.",
      },
      { status: 503 },
    );
  }

  let password = "";
  try {
    const body = (await req.json()) as { password?: unknown };
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!verifyPassword(password)) {
    // Slow down guessing without locking anyone out.
    await new Promise((resolve) => setTimeout(resolve, 500));
    return Response.json({ error: "Wrong password." }, { status: 401 });
  }

  const store = await cookies();
  store.set(ADMIN_COOKIE, sessionToken(), adminCookieOptions());
  return Response.json({ ok: true });
}
