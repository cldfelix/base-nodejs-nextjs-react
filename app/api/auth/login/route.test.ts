/** @jest-environment node */

jest.mock("@/lib/services/auth.service", () => ({
  loginWithCredentials: jest.fn(),
}));

jest.mock("@/lib/auth/session-cookie", () => ({
  buildSessionCookieSetHeader: jest.fn(() => `session=jwtvalor;`),
}));

import {
  CredentialsInvalidError,
  UnauthorizedError,
} from "@/lib/auth/authorize";
import * as Login from "@/lib/services/auth.service";
import * as Session from "@/lib/auth/session-cookie";

import { POST } from "./route";

const loginFn = jest.mocked(Login.loginWithCredentials);

describe("POST /api/auth/login", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("recusa payloads JSON malformados", async () => {
    const bad = await POST(
      new Request(`http://localhost/api/auth/login`, {
        body: `{invalid-json`,
        headers: new Headers({ "content-type": "application/json" }),
        method: "POST",
      }),
    );

    expect(bad.status).toBe(400);
    await expect(bad.json()).resolves.toMatchObject({
      error: expect.stringMatching(/JSON/i),
    });
  });

  it("responde 401 para falhas esperadas da camada domínio", async () => {
    loginFn.mockRejectedValueOnce(new CredentialsInvalidError());

    const resCred = await POST(
      jsonRequest({
        email: "a@test",
        password: "x",
      }),
    );
    await expectJSON(resCred, 401, /credenciais/i);

    loginFn.mockRejectedValueOnce(new UnauthorizedError(`revogado`));

    const resAuth = await POST(
      jsonRequest({
        email: "b@test",
        password: "y",
      }),
    );
    await expectJSON(resAuth, 401, /revogado/);
  });

  it("ignora valores não escalares vindos na carga antes de conferir login", async () => {
    loginFn.mockRejectedValueOnce(new CredentialsInvalidError());

    const resMixed = await POST(
      new Request(`http://localhost/api/auth/login`, {
        body: JSON.stringify({
          email: null,
          password: [1, 2, 3],
        }),
        headers: new Headers([[`Content-Type`, `application/json`]]),
        method: `POST`,
      }),
    );

    expect(loginFn).toHaveBeenCalledWith(``, ``);
    await expect(JSON.parse(await resMixed.text())).toMatchObject({
      error: expect.stringMatching(/credenciais/i),
    });
    expect(resMixed.status).toBe(401);
  });

  it("responde 500 para erro inesperado", async () => {
    loginFn.mockRejectedValueOnce(new RangeError(`db fora do ar`));

    const boom = await POST(
      jsonRequest({
        email: "boom@test",
        password: `z`,
      }),
    );

    expect(boom.status).toBe(500);
    await expect(boom.json()).resolves.toEqual({
      error: "Falha no login.",
    });
  });

  it("persiste JWT em JSON e header Set-Cookie", async () => {
    loginFn.mockResolvedValueOnce({
      accessToken: `token-jwt-bruto`,
      user: {
        id: `1`,
        email: `humano@test.dev`,
        roleSlug: `admin`,
        claims: {
          email: `humano@test.dev`,
          roleSlug: `admin`,
          permissions: [`user:manage`],
        },
        permissions: [`user:manage`],
      },
    });

    const ok = await POST(
      jsonRequest({
        email: `Humano@test.dev`,
        password: `ok`,
      }),
    );

    expect(ok.status).toBe(200);
    const body = (await ok.json()) as Record<string, unknown>;
    expect(body.accessToken).toBe(`token-jwt-bruto`);
    expect((body.user as { email: string }).email).toBe(`humano@test.dev`);
    expect(Session.buildSessionCookieSetHeader).toHaveBeenCalledWith(
      `token-jwt-bruto`,
    );
    expect(ok.headers.get("set-cookie")).toContain(`session=jwtvalor;`);
    expect(ok.headers.get("cache-control")).toBe("no-store");
  });
});

function jsonRequest(payload: Record<string, string>): Request {
  return new Request(`http://localhost/api/auth/login`, {
    body: JSON.stringify(payload),
    headers: new Headers([[`Content-Type`, `application/json`]]),
    method: `POST`,
  });
}

async function expectJSON(response: Response, status: number, pattern: RegExp) {
  expect(response.status).toBe(status);
  const parsed = (await response.json()) as { error: string };
  expect(parsed.error).toMatch(pattern);
}
