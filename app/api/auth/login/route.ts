import { NextResponse } from "next/server";

import {
  CredentialsInvalidError,
  UnauthorizedError,
} from "@/lib/auth/authorize";
import { buildSessionCookieSetHeader } from "@/lib/auth/session-cookie";
import { loginWithCredentials } from "@/lib/services/auth.service";

type LoginBody = { email?: unknown; password?: unknown };

/** POST /api/auth/login — emite JWT e cookie `session` HttpOnly */
export async function POST(request: Request) {
  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email : "";
  const password = typeof body.password === "string" ? body.password : "";

  try {
    const { accessToken, user } = await loginWithCredentials(email, password);
    const cookie = buildSessionCookieSetHeader(accessToken);
    const res = NextResponse.json(
      { accessToken, user },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      },
    );
    res.headers.append("Set-Cookie", cookie);
    return res;
  } catch (err) {
    if (err instanceof CredentialsInvalidError || err instanceof UnauthorizedError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Falha no login." }, { status: 500 });
  }
}
