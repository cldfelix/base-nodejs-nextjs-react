/** @jest-environment jsdom */

import { render, screen } from "@testing-library/react";

import ConsultasView from "./consultas-view";

const baseSession = (perms: string[] = [`user:read`]) =>
  ({
    email: `x@demo`,
    roleSlug: `analista`,
    sub: `s1`,
    permissions: perms,
  }) as const;

describe(`ConsultasView`, () => {
  it(`mostra ligações de admin apenas com user:manage`, () => {
    const { rerender } = render(
      <ConsultasView session={baseSession([`user:read`])} />,
    );
    expect(screen.getByRole(`note`)).toHaveTextContent(
      /sem.*user:manage/i,
    );
    rerender(<ConsultasView session={baseSession([`user:read`, `user:manage`])} />);
    expect(
      screen.getByRole(`link`, { name: /abrir zona/i }),    ).toHaveAttribute(`href`, `/admin`);
  });

  it(`lista permissões vazias com mensagem de fallback`, () => {
    render(<ConsultasView session={baseSession([])} />);
    expect(
      screen.getByText(/Nenhuma permissão listada/i),
    ).toBeInTheDocument();
  });
});
