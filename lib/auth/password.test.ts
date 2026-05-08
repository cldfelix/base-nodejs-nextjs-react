import { hashPassword, verifyPasswordHash } from "./password";

describe("password", () => {
  it("gera hashes distintos e valida senha corretamente", async () => {
    const a = await hashPassword("segredo!");
    const b = await hashPassword("segredo!");
    expect(a).not.toEqual(b);

    await expect(verifyPasswordHash("segredo!", a)).resolves.toBe(true);
    await expect(verifyPasswordHash("outra", a)).resolves.toBe(false);
    await expect(verifyPasswordHash("segredo!", "hash-invalido")).resolves.toBe(
      false,
    );
  });
});
