/** @jest-environment node */

jest.mock(`next/navigation`, () => ({
  redirect: jest.fn(() => {
    throw new Error(`redirect_trap`);
  }),
}));

jest.mock(`next/headers`, () => ({
  cookies: jest.fn(),
  headers: jest.fn(),
}));

jest.mock(`@/lib/server/session`);

jest.mock(`@/lib/auth/authorize`, () => {
  const actual = jest.requireActual(
    `@/lib/auth/authorize`,
  ) as typeof import("@/lib/auth/authorize");

  return {
    ...actual,
    assertPermissions: jest.fn(actual.assertPermissions),
  };
});

const fetchMock = jest.fn();

import * as Authorize from "@/lib/auth/authorize";

import AdminPage from "./page";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { getServerSession } from "@/lib/server/session";

(globalThis as typeof globalThis & { fetch?: typeof fetch }).fetch =
  fetchMock as unknown as typeof fetch;

const actualAuthorize = jest.requireActual(
  `@/lib/auth/authorize`,
) as typeof import("@/lib/auth/authorize");

const adminSession = () => ({
  email: `admin@demo.pt`,
  roleSlug: `admin`,
  permissions: [`user:manage`, `user:read`],
  sub: `ad1`,
});

function mockHeadersCookies() {
  jest.mocked(cookies).mockResolvedValueOnce({
    getAll: () => [{ name: `session`, value: `jwt-fixture` }],
  } as unknown as Awaited<ReturnType<typeof cookies>>);
  jest
    .mocked(headers)
    .mockResolvedValueOnce(new Headers([[`host`, `127.0.0.1:3333`]]));
}

describe(`AdminPage`, () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(Authorize.assertPermissions).mockImplementation(
      (...args: Parameters<typeof actualAuthorize.assertPermissions>) =>
        actualAuthorize.assertPermissions(...args),
    );
  });

  it(`requer sessão`, async () => {
    mockHeadersCookies();

    jest.mocked(getServerSession).mockResolvedValueOnce(null);

    await expect(AdminPage()).rejects.toThrow(`redirect_trap`);
    expect(jest.mocked(redirect)).toHaveBeenCalledWith(`/login`);
  });

  it(`bloqueia quem não possui manage`, async () => {
    mockHeadersCookies();

    jest.mocked(getServerSession).mockResolvedValueOnce({
      email: `m@test`,
      roleSlug: `member`,
      permissions: [`user:read`],
      sub: `mem`,
    });

    await expect(AdminPage()).rejects.toThrow(`redirect_trap`);
    expect(jest.mocked(redirect)).toHaveBeenCalledWith(`/forbidden?from=admin`);
  });

  it(`propaga erros inesperados após validar papel`, async () => {
    mockHeadersCookies();

    jest.mocked(Authorize.assertPermissions).mockImplementationOnce(() => {
      throw new Error(`ops-admin`);
    });
    jest.mocked(getServerSession).mockResolvedValueOnce(adminSession());

    await expect(AdminPage()).rejects.toThrow(`ops-admin`);
  });

  it(`extrai erro textual do corpo quando API falha`, async () => {
    mockHeadersCookies();

    jest.mocked(getServerSession).mockResolvedValueOnce(adminSession());

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 502,
      json: jest.fn(async () => ({ error: `gate indisponível` })),
    });

    const jsx = await AdminPage();

    expect(jsx).toMatchObject({
      props: expect.objectContaining({
        errorHint: `gate indisponível`,
        payload: null,
      }),
    });
  });

  it(`usa texto genérico se corpo omitir erro`, async () => {
    mockHeadersCookies();

    jest.mocked(getServerSession).mockResolvedValueOnce(adminSession());

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 418,
      json: jest.fn(async () => ({})),
    });

    const jsx = await AdminPage();

    expect(jsx.props.errorHint).toMatch(/418/);
    expect(fetchMock).toHaveBeenCalledWith(
      `http://127.0.0.1:3333/api/admin/users`,
      expect.objectContaining({ cache: `no-store` }),
    );
  });

  it(`continua mesmo com falha ao interpretar JSON de sucesso`, async () => {
    mockHeadersCookies();

    jest.mocked(getServerSession).mockResolvedValueOnce(adminSession());

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: jest.fn(async () => {
        throw new Error(`boom`);
      }),
    });

    const jsx = await AdminPage();

    expect(jsx).toMatchObject({
      props: expect.objectContaining({
        errorHint: null,
      }),
    });
    expect(JSON.stringify(jsx.props.payload)).toMatch(/incomple/);
  });

  it(`entrega dados quando GET devolve JSON válido`, async () => {
    mockHeadersCookies();

    jest.mocked(getServerSession).mockResolvedValueOnce(adminSession());

    const body = { users: [], meta: { ok: true } };

    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: jest.fn(async () => body),
    });

    const jsx = await AdminPage();

    expect(jsx).toMatchObject({
      props: expect.objectContaining({
        errorHint: null,
        payload: body,
      }),
    });
  });
});
