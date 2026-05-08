/** @jest-environment node */

import {
  buildLogoutSessionCookieHeader,
  buildSessionCookieSetHeader,
} from "./session-cookie";
import { AUTH_SESSION_COOKIE } from "./constants";

const PREV = process.env.NODE_ENV;
const PREV_MAX = process.env.JWT_COOKIE_MAX_AGE;

describe("session-cookie", () => {
  afterEach(() => {
    process.env.NODE_ENV = PREV;
    if (PREV_MAX === undefined) delete process.env.JWT_COOKIE_MAX_AGE;
    else process.env.JWT_COOKIE_MAX_AGE = PREV_MAX;
  });

  it("monta diretivas padrões em desenvolvimento", () => {
    process.env.NODE_ENV = "development";
    delete process.env.JWT_COOKIE_MAX_AGE;

    const line = buildSessionCookieSetHeader("token;x");
    expect(line).not.toContain("Secure");

    expect(line).toContain(`${AUTH_SESSION_COOKIE}=`);

    expect(line).toContain("SameSite=Lax");
    expect(line).toContain("Max-Age=86400");
  });

  it("adiciona Secure em production e permite Max-Age customizado", () => {
    process.env.NODE_ENV = "production";
    process.env.JWT_COOKIE_MAX_AGE = "-5";

    expect(buildSessionCookieSetHeader("valor")).toContain("; Secure");

    delete process.env.JWT_COOKIE_MAX_AGE;
    process.env.JWT_COOKIE_MAX_AGE = "120";
    expect(buildSessionCookieSetHeader("v")).toContain("Max-Age=120");
  });

  it("revoga sessão com cookie Max-Age=0 sem Secure em desenvolvimento", () => {
    process.env.NODE_ENV = "development";

    const line = buildLogoutSessionCookieHeader();

    expect(line).toContain("Max-Age=0");
    expect(line).not.toContain("; Secure");
  });

  it("acrescenta Secure na linha de logout apenas em production", () => {
    process.env.NODE_ENV = "production";

    expect(buildLogoutSessionCookieHeader()).toContain("; Secure");
  });
});
