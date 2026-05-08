/** @jest-environment node */

import {
  cookieGetFromCookieHeader,
  resolveAccessTokenFromIncomingRequest,
} from "./request-cookies";
import { AUTH_SESSION_COOKIE } from "./constants";

describe("request-cookies", () => {
  it("extrai Bearer preferencialmente", () => {
    const hdr = `session=hidden; unrelated=1`;

    const r = resolveAccessTokenFromIncomingRequest(
      new Request(`http://x/y`, {
        headers: new Headers([
          ["Authorization", `Bearer preferido-token`],
          ["cookie", hdr],
        ]),
      }),
    );

    expect(r).toBe("preferido-token");
  });

  it("fallback para cookie de sessão com encoding RFC", () => {
    const value = encodeURIComponent("tok+en/with");
    const request = new Request(`http://x/api`, {
      headers: new Headers([[`cookie`, `foo=bar; ${AUTH_SESSION_COOKIE}=${value}`]]),
    });
    expect(resolveAccessTokenFromIncomingRequest(request)).toBe("tok+en/with");

    const malformed = cookieGetFromCookieHeader("sem-igual; =x; ok=1")(AUTH_SESSION_COOKIE);
    expect(malformed).toBeUndefined();
  });
});
