/** @jest-environment node */


import type { JwtAccessClaims } from "@/lib/auth/types";
import { signAccessToken } from "@/lib/auth/jwt";

import { GET } from "./route";

const SEGREDO_TESTE = `${`ux`.repeat(16)}`;

describe("GET /api/admin/users", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = SEGREDO_TESTE;
  });

  afterAll(() => {
    delete process.env.JWT_SECRET;
  });

  it("retorna mensagem sintética 401 quando não existe token", async () => {
    const resposta = await GET(
      new Request(`http://localhost/api/admin/users`, { headers: {} }),
    );

    expect(resposta.status).toBe(401);
    await expect(JSON.parse(await resposta.text())).toMatchObject({
      error: expect.stringContaining(`JWT`),
    });
  });

  it("403 quando papel não satisfaz permissão obrigatória", async () => {
    const token = await emitirToken({
      usuario: `id-membro`,
      claims: {
        email: `membro@test.dev`,
        roleSlug: `member`,
        permissions: [`user:read`],
      },
    });

    const resposta = await GET(
      comCabecalhoBearer(`${token}`, `http://localhost/api/admin/permissivo`),
    );

    await expect(JSON.parse(await resposta.text())).toMatchObject({
      error: expect.stringContaining(`user:manage`),
    });
    expect(resposta.status).toBe(403);
  });

  it("401 quando o token textual não passa em `jsonwebtoken`", async () => {
    const resposta = await GET(
      comCabecalhoBearer(`invalido`, `http://localhost/api/admin/ruim`),
    );

    await expect(JSON.parse(await resposta.text())).toMatchObject({
      error: expect.stringMatching(/jwt/i),
    });
    expect(resposta.status).toBe(401);
  });


  it("200 com metadados e lista vazia para administradores totais", async () => {
    const token = await emitirToken({
      usuario: `root`,
      claims: {
        email: `@`,
        roleSlug: `admin`,
        permissions: [`user:manage`, `user:read`],
      },
    });

    const resposta = await GET(comCabecalhoBearer(`${token}`));

    const corpo = (await JSON.parse(await resposta.text())) as {
      meta: Record<string, string>;
      users: unknown[];
    };

    expect(resposta.status).toBe(200);
    expect(Array.isArray(corpo.users)).toBeTruthy();
    expect(corpo.meta.resource.endsWith(`/api/admin/users`)).toBe(true);
    expect(resposta.headers.get(`cache-control`)).toBe(`no-store`);
  });
});

async function emitirToken(input: {
  usuario: string;
  claims: JwtAccessClaims;
}) {
  return signAccessToken(input.usuario, input.claims);
}

function comCabecalhoBearer(
  token: string,
  url = `http://localhost/api/admin/users`,
) {
  return new Request(url, {
    headers: new Headers([[`authorization`, `Bearer ${token}`]]),
  });
}
