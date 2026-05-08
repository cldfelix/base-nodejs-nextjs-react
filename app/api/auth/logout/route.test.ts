/** @jest-environment node */

import { POST } from "./route";

describe("POST /api/auth/logout", () => {
  const prev = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = prev;
  });

  it("elimina cookie HTTP-only e ecoa json estático", async () => {
    process.env.NODE_ENV = "development";

    const res = POST();

    await expect(res.json()).resolves.toEqual({ ok: true });

    const header = res.headers.get(`set-cookie`) ?? ``;

    expect(header.toLowerCase()).toMatch(/max-age=0/);

    expect(header).toMatch(/session=/);
  });
});
