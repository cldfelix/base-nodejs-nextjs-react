import { AUTH_SESSION_COOKIE } from "./constants";

function cookieMaxAgeSeconds(): number {
  const parsed = Number.parseInt(process.env.JWT_COOKIE_MAX_AGE ?? "86400", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 86400;
}

/**
 * Linha inteira adequada ao header HTTP `Set-Cookie` para o token de sessão.
 */
export function buildSessionCookieSetHeader(accessToken: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const maxAge = cookieMaxAgeSeconds();

  const parts = [
    `${AUTH_SESSION_COOKIE}=${encodeURIComponent(accessToken)}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];

  return `${parts.join("; ")}${secure}`;
}

/**
 * Encerra sessão com cookie expirado (header `Set-Cookie`).
 */
export function buildLogoutSessionCookieHeader(): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";

  const parts = [
    `${AUTH_SESSION_COOKIE}=`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    "Max-Age=0",
  ];

  return `${parts.join("; ")}${secure}`;
}
