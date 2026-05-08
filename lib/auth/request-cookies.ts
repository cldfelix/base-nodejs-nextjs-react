import {
  resolveAuthTokenFromRequest,
  type CookieGet,
} from "./authorize";

/** Traduz header `cookie` HTTP em função compatível com `resolveAuthTokenFromRequest`. */
export function cookieGetFromCookieHeader(
  cookieHeader: string | null,
): CookieGet {
  const map: Record<string, string> = {};
  cookieHeader?.split(";").forEach((segment) => {
    const idx = segment.indexOf("=");
    if (idx < 1) return;
    const k = segment.slice(0, idx).trim();
    map[k] = decodeURIComponent(segment.slice(idx + 1).trim());
  });
  return (key: string) =>
    typeof map[key] === "string" ? { value: map[key] } : undefined;
}

/** Bearer ou cookie `session` já sem espaços externos. */
export function resolveAccessTokenFromIncomingRequest(request: Request) {
  const getter = cookieGetFromCookieHeader(request.headers.get("cookie"));
  return resolveAuthTokenFromRequest(request.headers, getter)?.trim();
}
