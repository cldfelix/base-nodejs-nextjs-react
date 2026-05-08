/** @jest-environment node */

jest.mock("../server/database", () => ({
  getDb: jest.fn(),
}));

jest.mock("@/lib/auth/password", () => {
  const actual = jest.requireActual<typeof import("@/lib/auth/password")>(
    "@/lib/auth/password",
  );

  return {
    ...actual,
    verifyPasswordHash: jest.fn(),
  };
});

import jwtPkg from "jsonwebtoken";

import * as password from "@/lib/auth/password";
import { getDb } from "../server/database";

import type { DbGetter } from "./auth.service";
import { loginWithCredentials } from "./auth.service";

const signSpy = jest.spyOn(jwtPkg, "sign");

describe("loginWithCredentials", () => {
  const userRowValid = {
    id: `11111111-1111-1111-1111-111111111111`,
    email: `login@test.dev`,
    passwordHash: `$2a$10$ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghi`,
    roleSlug: `admin`,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(getDb).mockReset();
    jest.mocked(password.verifyPasswordHash).mockResolvedValue(true);
    signSpy.mockImplementation(() => `jwt-mock`);
    process.env.JWT_SECRET = `${"ab".repeat(16)}`;
  });

  afterAll(() => {
    signSpy.mockRestore();
  });

  function createMockDb(usersResult: unknown[], permRows: unknown[]): DbGetter {
    let selects = 0;

    const dbStub = {
      select: jest.fn(() => undefined as unknown),
    };

    dbStub.select.mockImplementation(() => {
      selects += 1;
      if (selects === 1) {
        return {
          from: jest.fn(() => ({
            where: jest.fn(() => ({
              limit: jest.fn(() => Promise.resolve(usersResult)),
            })),
          })),
        };
      }

      if (selects === 2) {
        return {
          from: jest.fn(() => ({
            innerJoin: jest.fn(() => ({
              where: jest.fn(() => Promise.resolve(permRows)),
            })),
          })),
        };
      }

      throw new Error(`consultas Drizzle não previstas (${selects})`);
    });

    return () =>
      dbStub as unknown as ReturnType<typeof import("../server/database").getDb>;
  }

  it("recusa payloads inválidos antes de usar o Pool", async () => {
    const noopDb = jest.fn(() => {
      throw new Error("db não inicializado antes da sanitização inicial");
    });

    await expect(
      loginWithCredentials(` `, `x`, {
        getDbFn: noopDb as unknown as DbGetter,
      }),
    ).rejects.toMatchObject({
      name: "CredentialsInvalidError",
    });

    expect(noopDb).not.toHaveBeenCalled();

    await expect(
      loginWithCredentials(`algo@test.dev`, ``, {}),
    ).rejects.toMatchObject({
      name: "CredentialsInvalidError",
    });
  });

  it("rejeita credenciais fracas vindas das consultas", async () => {
    await expect(
      loginWithCredentials(`missing@test.dev`, `pwd`, {
        getDbFn: createMockDb([], []),
      }),
    ).rejects.toMatchObject({
      name: "CredentialsInvalidError",
    });

    await expect(
      loginWithCredentials(`login@test.dev`, `x`, {
        getDbFn: createMockDb(
          [{ ...userRowValid, passwordHash: `curtinho` }],
          [],
        ),
      }),
    ).rejects.toMatchObject({
      name: "CredentialsInvalidError",
    });

    jest.mocked(password.verifyPasswordHash).mockResolvedValueOnce(false);

    await expect(
      loginWithCredentials(`login@test.dev`, `senha-invalida`, {
        getDbFn: createMockDb(
          [{ ...userRowValid, email: `login@test.dev` }],
          [{ slug: "user:read" }],
        ),
      }),
    ).rejects.toMatchObject({
      name: `CredentialsInvalidError`,
    });
  });

  it("retorna entrada vazia para senhas quando o JSON não usa string escalável", async () => {
    const noop = jest.fn(() => {
      throw new Error("`getDbFn` não deveria ser consultado antes da sanitização inicial");
    });

    await expect(
      loginWithCredentials(`texto@test.dev`, null as unknown as string, {
        getDbFn: noop as unknown as DbGetter,
      }),
    ).rejects.toMatchObject({
      name: `CredentialsInvalidError`,
    });

    expect(noop).not.toHaveBeenCalled();
  });

  it("usa `getDb` por omissão quando `options.getDbFn` não é enviado", async () => {
    jest.mocked(getDb).mockImplementation(
      () =>
        createMockDb([{ ...userRowValid }], [{ slug: "user:read" }])(),
    );

    await loginWithCredentials(`login@test.dev`, `boa`);

    expect(getDb).toHaveBeenCalledTimes(1);
  });

  it("constrói payloads coerentes e encaminha apenas uma assinatura real", async () => {
    const resultado = await loginWithCredentials(`login@test.dev`, `boa`, {
      getDbFn: createMockDb(
        [{ ...userRowValid }],
        [
          { slug: "user:read" },
          { slug: "user:manage" },
          { slug: "user:read" },
        ],
      ),
    });

    expect(resultado).toMatchObject({
      accessToken: "jwt-mock",
      user: {
        permissions: [`user:read`, `user:manage`],
        roleSlug: "admin",
      },
    });

    expect(signSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        email: userRowValid.email,
        roleSlug: userRowValid.roleSlug,
      }),
      expect.any(String),
      expect.objectContaining({
        algorithm: `HS256`,
      }),
    );
  });

  it("mantém comportamento mesmo com emails misturados", async () => {
    await loginWithCredentials(` Login@test.dev `, `ok`, {
      getDbFn: createMockDb(
        [
          {
            ...userRowValid,
            email: `login@test.dev`,
          },
        ],
        [{ slug: "user:read" }],
      ),
    });

    expect(password.verifyPasswordHash).toHaveBeenCalledWith(
      "ok",
      userRowValid.passwordHash,
    );
  });
});
