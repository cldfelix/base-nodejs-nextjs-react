/** @jest-environment node */

import { renderToStaticMarkup } from "react-dom/server";

import ForbiddenPage from "./page";

describe(`ForbiddenPage`, () => {
  it(`lista o parâmetro opcional quando from está presente`, async () => {
    const el = await ForbiddenPage({
      searchParams: Promise.resolve({ from: `admin` }),
    });

    expect(renderToStaticMarkup(el)).toMatch(/403/);
    expect(renderToStaticMarkup(el)).toMatch(/admin/);
  });

  it(`omitir blocos quando não existe parâmetro from`, async () => {
    const el = await ForbiddenPage({
      searchParams: Promise.resolve({}),
    });

    const html = renderToStaticMarkup(el);
    expect(html).toMatch(/acesso recusado/i);
    expect(html).not.toMatch(/Recurso alvo relatado/);
  });

  it(`fallback para pesquisas ausentes`, async () => {
    const el = await ForbiddenPage({});
    expect(renderToStaticMarkup(el)).toMatch(/acesso recusado/i);
  });
});
