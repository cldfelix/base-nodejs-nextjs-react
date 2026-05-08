import { AUTH_SESSION_COOKIE } from "./constants";

function readBearer(headers: Headers): string | undefined {
  const authorization = headers.get("authorization") ?? "";
  const m = /^Bearer\s+(.+)$/i.exec(authorization.trim());
  if (!m) return undefined;
  return m[1]?.trim();
}

/** Mapa opcional igual ao formato de `cookies` do middleware Next (`get` retorna objeto com `.value`). */
export type CookieGet = (
  key: string,
) => undefined | string | null | { value: string };

/**
 * Obtém JWT do header Authorization (`Bearer`) ou do cookie configurado (`session`).
 */
export function resolveAuthTokenFromRequest(
  headers: Headers,
  getCookie?: CookieGet,
): string | undefined {
  const bearer = readBearer(headers);
  if (bearer) return bearer;

  const c = getCookie?.(AUTH_SESSION_COOKIE);
  if (typeof c === "string") return c;
  if (c && typeof c === "object" && "value" in c && c.value)
    return c.value;

  return undefined;
}

/**
 * Todas `required` devem estar em `effective` ou retorna erro.
 */
export function assertPermissions(
  effective: string[],
  required: readonly string[],
): void {
  if (required.length === 0) return;
  const set = new Set(effective);
  for (const p of required) {
    if (!set.has(p)) {
      throw new ForbiddenError(`Permissão exigida: ${p}`);
    }
  }
}

export class UnauthorizedError extends Error {
  declare readonly statusCode: number;
  constructor(message = "Não autorizado.") {
    super(message);
    this.name = "UnauthorizedError";
    this.statusCode = 401;
  }
}

export class ForbiddenError extends Error {
  declare readonly statusCode: number;
  constructor(message = "Sem permissão para este recurso.") {
    super(message);
    this.name = "ForbiddenError";
    this.statusCode = 403;
  }
}

export class CredentialsInvalidError extends UnauthorizedError {
  constructor() {
    super("Credenciais inválidas.");
    this.name = "CredentialsInvalidError";
  }
}
