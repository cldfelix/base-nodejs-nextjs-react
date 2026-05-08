/** @jest-environment node */

import { stringifyCookieStore } from "./cookie-string";

describe("stringifyCookieStore", () => {
  it("monta lista separada por ponto-e-vírgula", () => {
    expect(
      stringifyCookieStore([
        { name: "session", value: "a;b" },
        { name: "prefs", value: "x=y" },
      ]),
    ).toBe(
      `session=${encodeURIComponent(`a;b`)}; prefs=${encodeURIComponent(`x=y`)}`,
    );
  });

  it("aceita iterável preguiçoso quando vazio", () => {
    expect(stringifyCookieStore([])).toBe(``);
  });
});
