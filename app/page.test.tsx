import { render, screen } from "@testing-library/react";

import Page from "./page";

describe("Page", () => {
  it("renderiza o herói e a descrição do design system", () => {
    render(<Page />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /confiança e clareza para produtos de negócio/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/paleta corporativa azul-neutra/i),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/demonstração jwt \+ rbac/i),
    ).toBeInTheDocument();
  });

  it("exibe amostras de componentes shadcn e navegação RBAC", () => {
    const { container } = render(<Page />);

    expect(screen.getByText(`Ação principal`)).toBeInTheDocument();
    expect(screen.getByText(`Secundário`)).toBeInTheDocument();
    expect(screen.getByText(/risco e compliance/i)).toBeInTheDocument();
    expect(screen.getByRole(`alert`)).toBeInTheDocument();

    expect(
      screen.getByRole("region", { name: /amostra semântica de cores/i }),
    ).toBeInTheDocument();

    expect(screen.getByRole(`link`, { name: /^entrar$/i })).toHaveAttribute(
      `href`,
      `/login`,
    );

    const rbacNav = screen.getByRole(`navigation`, {
      name: /vistas de demonstração rbac/i,
    });

    expect(screen.getByRole(`link`, { name: /painel/i })).toHaveAttribute(
      `href`,
      `/dashboard`,
    );
    expect(screen.getByRole(`link`, { name: /^consultas$/i })).toHaveAttribute(
      `href`,
      `/consultas`,
    );

    expect(
      rbacNav.querySelector(`a[href="/admin"]`)?.textContent,
    ).toMatch(/Admin/);
    expect(screen.getByRole(`link`, { name: /403 exemplo/i })).toHaveAttribute(
      `href`,
      `/forbidden`,
    );

    expect(container.firstElementChild).toHaveClass(
      `flex`,
      `min-h-[60dvh]`,
      `flex-1`,
      `flex-col`,
    );
  });
});
