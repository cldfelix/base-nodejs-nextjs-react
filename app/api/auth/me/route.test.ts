/** @jest-environment node */

jest.mock("@/lib/auth/jwt", () => ({
  verifyAccessToken: jest.fn(),
}));

import { UnauthorizedError } from "@/lib/auth/authorize";
import * as JWT from "@/lib/auth/jwt";

import { GET } from "./route";

describe("GET /api/auth/me", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = `${"jw".repeat(16)}`; // apenas para garantir inicialização opcional das libs
    delete process.env.JWT_COOKIE_MAX_AGE;
  });

  it("bloqueia requisição sem token", async () => {
    const res = await GET(
      new Request(`http://localhost/api/auth/me`, { headers: {} }),
    );
    expect(res.status).toBe(401);
    await expect(res.json()).resolves.toMatchObject({
      error: expect.stringContaining("sessão"),
    });
  });

  it("delega formato final para JWT verificado", async () => {
    jest.mocked(JWT.verifyAccessToken).mockResolvedValueOnce({
      sub: `u1`,
      email: `humano@test`,
      roleSlug: `member`,
      permissions: [`user:read`],
    });

    const res = await GET(
      new Request(`http://localhost/api/auth/me`, {
        headers: new Headers({
          Authorization: `Bearer token-topo`,
        }),
      }),
    );

    await expect(res.json()).resolves.toEqual({
      sub: `u1`,
      email: `humano@test`,
      roleSlug: `member`,
      permissions: [`user:read`],
    });

    expect(res.headers.get(`cache-control`)).toBe(`no-store`);
  });

  it("propaga UnauthorizedError tratando demais falhas genericamente", async () => {
    jest.mocked(JWT.verifyAccessToken).mockRejectedValueOnce(new Error(`boom`));

    let res = await GET(
      new Request(`http://localhost/api/auth/me`, {
        headers: new Headers({
          Cookie: `session=valor`,
        }),
      }),
    );
    expect(res.status).toBe(401);
    let body = await res.json();
    expect(body.error).toBe(`Token inválido.`);

    jest
      .mocked(JWT.verifyAccessToken)
      .mockRejectedValueOnce(new UnauthorizedError(`expirado`));

    res = await GET(
      new Request(`http://localhost/api/auth/me`, {
        headers: new Headers({
          Cookie: `session=valor-atual`,
        }),
      }),
    );
    body = await res.json();
    expect(body.error).toBe(`expirado`);
    expect(res.status).toBe(401);
  });
});
