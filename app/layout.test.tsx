jest.mock(`@/components/app-header`, () => ({
  AppHeader: () => <header data-testid="app-header-mock" />,
}));

import { renderToStaticMarkup } from "react-dom/server";

import RootLayout, { metadata } from "./layout";

describe("RootLayout", () => {
  it("define metadados", () => {
    expect(metadata).toEqual({
      title: "base-nodejs-nextjs-react",
      description: "Projeto base com Next.js e React",
    });
  });

  it("estrutura html/lang e body com children", () => {
    const markup = renderToStaticMarkup(
      <RootLayout>
        <span>Filho</span>
      </RootLayout>,
    );

    expect(markup).toMatch(/lang="pt-BR"/);
    expect(markup).toContain("<body");
    expect(markup).toContain("Filho");
    expect(markup).toContain(`data-testid="app-header-mock"`);
    expect(markup).toContain(`Saltar para o conteúdo`);
    expect(markup).toContain(`id="conteudo-principal"`);
  });
});
