/** @jest-environment node */

jest.mock(`next/navigation`, () => ({
  redirect: jest.fn(() => {
    throw new Error(`redirect_trap`);
  }),
}));

jest.mock(`@/lib/server/session`);

import DashboardPage from "./page";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/server/session";

const sessionClaims = () => ({
  email: `ana@demo.pt`,
  roleSlug: `member`,
  permissions: [`user:read`],
  sub: `test-sub`,
});

describe(`DashboardPage`, () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it(`redireciona quando não há sessão`, async () => {
    jest.mocked(getServerSession).mockResolvedValueOnce(null);

    await expect(DashboardPage()).rejects.toThrow(`redirect_trap`);
    expect(jest.mocked(redirect)).toHaveBeenCalledWith(`/login`);
  });

  it(`delega vista quando existem claims`, async () => {
    const claims = sessionClaims();
    jest.mocked(getServerSession).mockResolvedValueOnce(claims);

    const jsx = await DashboardPage();

    expect(jsx).toMatchObject({
      props: expect.objectContaining({ session: claims }),
    });
    expect(jest.mocked(redirect)).not.toHaveBeenCalled();
  });
});
