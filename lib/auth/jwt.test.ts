/** @jest-environment node */

import jwtPkg from "jsonwebtoken";

import type { JwtPayload as StandardDecoded } from "jsonwebtoken";

import { UnauthorizedError } from "./authorize";
import {
  getJwtExpiry,
  signAccessToken,
  verifyAccessToken,
} from "./jwt";

describe("jwt (jsonwebtoken)", () => {
  const ORIGIN_SECRET = process.env.JWT_SECRET;
  const ORIGIN_EXPIRY = process.env.JWT_EXPIRES_IN;

  beforeEach(() => {
    process.env.JWT_SECRET = `${`ab`.repeat(16)}`;
    delete process.env.JWT_EXPIRES_IN;
  });

  afterEach(() => {
    if (ORIGIN_SECRET === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = ORIGIN_SECRET;

    if (ORIGIN_EXPIRY === undefined) delete process.env.JWT_EXPIRES_IN;
    else process.env.JWT_EXPIRES_IN = ORIGIN_EXPIRY;
  });

  it("JWT_EXPIRES_IN opcional volta ao padrão 24h", () => {
    expect(getJwtExpiry()).toBe(`24h`);

    process.env.JWT_EXPIRES_IN = `3600s`;
    expect(getJwtExpiry()).toBe(`3600s`);

    delete process.env.JWT_EXPIRES_IN;
    expect(getJwtExpiry()).toBe(`24h`);
  });

  it("permite ciclo round-trip quando assinado com o mesmo segredo configurado no ambiente", async () => {
    process.env.JWT_EXPIRES_IN = `7200`;

    const token = await signAccessToken(`id-alfa`, {
      email: `a@test.dev`,
      roleSlug: `admin`,
      permissions: [`user:read`, `user:manage`],
    });

    const decoded = jwtPkg.decode(token) as StandardDecoded &
      Record<string, unknown>;

    expect(typeof decoded.exp).toBe(`number`);

    await expect(
      verifyAccessToken(token),
    ).resolves.toMatchObject({
      sub: `id-alfa`,
      email: `a@test.dev`,
      roleSlug: `admin`,
      permissions: [`user:read`, `user:manage`],
    });
  });

  it("rejeita assinatura com segredo inconsistente após rodízio artificial", async () => {
    const token = await signAccessToken(`u1`, {
      email: `b@test`,
      roleSlug: `member`,
      permissions: [`user:read`],
    });

    process.env.JWT_SECRET = `${`cd`.repeat(16)}`;
    await expect(verifyAccessToken(token)).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
  });

  it("falha com claims incompletas ou apenas parciais", async () => {
    const segredoRuim = `${`ef`.repeat(16)}`;
    process.env.JWT_SECRET = segredoRuim;

    const apenasParcial = jwtPkg.sign(
      { apenasCampoExtra: true, sub: `s` },
      segredoRuim,
      {
        expiresIn: `10m`,
        algorithm: `HS256`,
      },
    );

    await expect(
      verifyAccessToken(apenasParcial),
    ).rejects.toBeInstanceOf(UnauthorizedError);

    const incompleto = jwtPkg.sign(
      {
        sub: `sub-missing`,
        email: `mistura@test.dev`,
      },
      segredoRuim,
      {
        expiresIn: `40m`,
        algorithm: `HS256`,
      },
    );

    await expect(
      verifyAccessToken(incompleto),
    ).rejects.toMatchObject({
      message: expect.stringContaining("incompletos"),
    });
  });

  it("lança erro de config quando JWT_SECRET < 32", async () => {
    process.env.JWT_SECRET = `curtinho`;

    await expect(
      signAccessToken(`sub`, {
        email: `@`,
        roleSlug: `m`,
        permissions: [`user:read`],
      }),
    ).rejects.toThrow(/JWT_SECRET/);
  });

  it("rejeita array de permissões com tipagem heterogênea", async () => {
    process.env.JWT_SECRET = `${`gh`.repeat(16)}`;

    const token = jwtPkg.sign(
      {
        sub: `s5`,
        email: `tipo@test.dev`,
        roleSlug: `member`,
        permissions: [`ok`, 10, {}],
      } as unknown as StandardDecoded,
      readSecretFromEnv(),
      {
        expiresIn: `1h`,
        algorithm: `HS256`,
      },
    );

    await expect(
      verifyAccessToken(token),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });
});

function readSecretFromEnv() {
  const raw = process.env.JWT_SECRET;
  if (!raw) {
    throw new Error(`JWT_SECRET deveria existir dentro do cenário de testes.`);
  }
  return raw;
}
