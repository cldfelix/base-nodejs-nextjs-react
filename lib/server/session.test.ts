/** @jest-environment node */

jest.mock("next/headers", () => ({
  cookies: jest.fn(),
}));

jest.mock("@/lib/auth/jwt", () => ({
  verifyAccessToken: jest.fn(),
}));

import { UnauthorizedError } from "@/lib/auth/authorize";
import { AUTH_SESSION_COOKIE } from "@/lib/auth/constants";
import { verifyAccessToken } from "@/lib/auth/jwt";

import type { cookies as cookiesFnImported } from "next/headers";
import { cookies } from "next/headers";

import { getServerSession } from "./session";

type CookieJar = Awaited<ReturnType<typeof cookiesFnImported>>;

const cookiesFn = jest.mocked(cookies);

const verifyToken = jest.mocked(verifyAccessToken);

describe("getServerSession", () => {
  beforeEach(() => {
    cookiesFn.mockReset();
    verifyToken.mockReset();
  });

  function mockJar(value: string | undefined) {
    cookiesFn.mockResolvedValue({
      get: (key: string) =>
        key === AUTH_SESSION_COOKIE && value !== undefined ? { value } : undefined,
    } as CookieJar);
  }

  it("devolve claims válidas quando o cookie existe", async () => {
    mockJar("tok");

    verifyToken.mockResolvedValue({
      sub: "subject",
      email: "e@test",
      roleSlug: "admin",
      permissions: ["user:manage"],
    });

    await expect(getServerSession()).resolves.toEqual({
      sub: "subject",
      email: "e@test",
      roleSlug: "admin",
      permissions: ["user:manage"],
    });
  });

  it("devolve null sem cookie ou token em branco", async () => {
    mockJar(undefined);
    await expect(getServerSession()).resolves.toBeNull();

    mockJar("   ");
    await expect(getServerSession()).resolves.toBeNull();
  });

  it("devolve null quando verifyAccessToken falha", async () => {
    mockJar("valor");

    verifyToken.mockRejectedValue(new UnauthorizedError("inválido"));
    await expect(getServerSession()).resolves.toBeNull();

    verifyToken.mockRejectedValue(new Error("outro"));
    await expect(getServerSession()).resolves.toBeNull();
  });
});
