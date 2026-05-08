/** @jest-environment node */

jest.mock(`next/navigation`, () => ({
  redirect: jest.fn(() => {
    throw new Error(`redirect_trap`);
  }),
}));

jest.mock(`@/lib/auth/authorize`, () => {
  const actual = jest.requireActual(
    `@/lib/auth/authorize`,
  ) as typeof import("@/lib/auth/authorize");

  return {
    ...actual,
    assertPermissions: jest.fn(actual.assertPermissions),
  };
});

jest.mock(`@/lib/server/session`);

import * as Authorize from "@/lib/auth/authorize";
import ConsultasPage from "./page";
import { redirect } from "next/navigation";

import { getServerSession } from "@/lib/server/session";

const sess = (perms: string[]) => ({
  email: `boa@demo.pt`,
  roleSlug: `mixed`,
  permissions: perms,
  sub: `c1`,
});

const actualAuthorize = jest.requireActual(
  `@/lib/auth/authorize`,
) as typeof import("@/lib/auth/authorize");

describe(`ConsultasPage`, () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(Authorize.assertPermissions).mockImplementation(
      (...args: Parameters<typeof actualAuthorize.assertPermissions>) =>
        actualAuthorize.assertPermissions(...args),
    );
  });

  it(`redireciona quando não há sessão`, async () => {
    jest.mocked(getServerSession).mockResolvedValueOnce(null);

    await expect(ConsultasPage()).rejects.toThrow(`redirect_trap`);
    expect(jest.mocked(redirect)).toHaveBeenCalledWith(`/login`);
  });

  it(`redireciona quando falta permissão de leitura`, async () => {
    jest
      .mocked(getServerSession)
      .mockResolvedValueOnce(sess([`something:else`]));

    await expect(ConsultasPage()).rejects.toThrow(`redirect_trap`);
    expect(jest.mocked(redirect)).toHaveBeenCalledWith(`/forbidden?from=consultas`);
  });

  it(`mantém página quando user:read presente`, async () => {
    const claims = sess([`user:read`]);
    jest.mocked(getServerSession).mockResolvedValueOnce(claims);

    const jsx = await ConsultasPage();

    expect(jsx).toMatchObject({
      props: expect.objectContaining({ session: claims }),
    });
  });

  it(`propaga erros não previstos após ler sessão`, async () => {
    jest.mocked(Authorize.assertPermissions).mockImplementationOnce(() => {
      throw new Error(`ops-consultas`);
    });
    jest
      .mocked(getServerSession)
      .mockResolvedValueOnce(sess([`user:read`]));

    await expect(ConsultasPage()).rejects.toThrow(`ops-consultas`);
  });
});
