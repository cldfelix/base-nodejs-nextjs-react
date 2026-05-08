/** @jest-environment node */

import { NextRequest } from "next/server";
import jwtPkg from "jsonwebtoken";

import type { CookieGet } from "@/lib/auth/authorize";
import {
  cookieGetFromCookies,
  guardAdminApiRoutes,
} from "@/lib/auth/guard-admin-apis";

describe("cookieGetFromCookies", () => {
  it("espelha o contrato esperado pela API de cookies Next", () => {
    const cookiesStub = {
      get: jest.fn((name: string) =>
        name === `session` ? { value: `inner-jwt` } : undefined,
      ),
    };

    const getCookie: CookieGet = cookieGetFromCookies(cookiesStub);

    expect(getCookie(`session`)).toEqual({ value: `inner-jwt` });
    expect(getCookie(`outra`)).toBeUndefined();
  });
});

describe("guardAdminApiRoutes", () => {
  const verifySpy = jest.spyOn(jwtPkg, "verify");

  beforeEach(() => {
    verifySpy.mockClear();
    jest.clearAllMocks();
    process.env.JWT_SECRET =
      `${`ga`.repeat(16)}`; /* seguro ≥32 apenas para cenários onde o código chama jwt.verify */;
  });

  afterAll(() => {
    verifySpy.mockRestore();
  });

  it("retorna JSON 401 antes de rodar jwt.verify quando o token falta inteiro", async () => {
    const req = new NextRequest(`http://localhost/api/admin/indisponivel`);

    await expect(await guardAdminApiRoutes(req)).toMatchObject({ status: 401 });
    expect(verifySpy).not.toHaveBeenCalled();
  });

  it("quando jwt.verify falha, retorna Unauthorized com texto amigável", async () => {
    verifySpy.mockImplementationOnce(() => {
      throw new jwtPkg.JsonWebTokenError(`mensagem sintética`);
    });

    const req = new NextRequest(`http://localhost/api/admin/erro-verify`, {
      headers: new Headers([[`authorization`, `Bearer qualquer-valor`]]),
    });

    const resposta = await guardAdminApiRoutes(req);

    await expect(JSON.parse(await resposta!.text())).toMatchObject({
      error: expect.stringMatching(/jwt/i),
    });
    expect(resposta?.status).toBe(401);
  });

  it("traduz papel sem `user:manage` em HTTP 403", async () => {
    verifySpy.mockImplementationOnce(() => ({
      email: `m@test.dev`,
      roleSlug: `member`,
      permissions: [`user:read`],
      sub: `sub-membro`,
    }));

    const resposta = await guardAdminApiRoutes(
      new NextRequest(`http://localhost/api/admin/sem-privilegio`, {
        headers: new Headers([[`cookie`, `session=jwt-legitimo`]]),
      }),
    );

    expect(resposta?.status).toBe(403);
    await expect(JSON.parse(await resposta!.text())).toMatchObject({
      error: expect.stringContaining(`user:manage`),
    });
  });

  it("autoriza `null` no pipeline quando há permissões corretas", async () => {
    verifySpy.mockImplementationOnce(() => ({
      email: `a@test.dev`,
      roleSlug: `admin`,
      permissions: [`user:manage`, `user:read`],
      sub: `sub-root`,
      exp: Math.floor(Date.now() / 1000) + 240,
      iat: Math.floor(Date.now() / 1000),
    }));

    await expect(
      guardAdminApiRoutes(
        new NextRequest(`http://localhost/api/admin/ok`, {
          headers: new Headers([[`authorization`, `Bearer topo`]]),
        }),
      ),
    ).resolves.toBeNull();
  });
});
