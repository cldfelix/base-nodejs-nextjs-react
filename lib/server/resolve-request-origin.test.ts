/** @jest-environment node */

import { resolveRequestOrigin } from "./resolve-request-origin";

describe("resolveRequestOrigin", () => {
  it("retorna localhost quando falta Host", () => {
    process.env.PORT = `4321`;

    expect(resolveRequestOrigin(new Headers())).toEqual(`http://127.0.0.1:4321`);

    delete process.env.PORT;
    expect(resolveRequestOrigin(new Headers())).toEqual(`http://127.0.0.1:3000`);
  });

  it("respeita x-forwarded-host e primeira entrada de proto", () => {
    const h = new Headers({
      "x-forwarded-host": `painel.demo`,
      "x-forwarded-proto": `https`,
    });

    expect(resolveRequestOrigin(h)).toEqual(`https://painel.demo`);
  });

  it(`assume http para núcleo local 127.0.0.1 sem proto explícito`, () => {
    expect(
      resolveRequestOrigin(new Headers({ host: `127.0.0.1:4444` })),
    ).toEqual(`http://127.0.0.1:4444`);
  });

  it(`assume https para hosts externos sem proto`, () => {
    expect(
      resolveRequestOrigin(new Headers({ host: `192.168.0.44:9080` })),
    ).toEqual(`https://192.168.0.44:9080`);
  });

  it(`mantém http quando o primeiro segmento de proto vem vazio`, () => {
    const h = new Headers({
      host: `api.seguro.dev`,
      [`x-forwarded-proto`]: `  , https `,
    });

    expect(resolveRequestOrigin(h)).toEqual(`http://api.seguro.dev`);
  });
});
