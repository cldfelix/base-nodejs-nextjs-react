/** @jest-environment jsdom */

import { render, screen } from "@testing-library/react";

import AdminView from "./admin-view";

const sess = () => ({
  email: `ad@demo`,
  roleSlug: `admin`,
  permissions: [`user:manage`],
  sub: `a1`,
});

describe(`AdminView`, () => {
  it(`mostra erro dedicado quando a API falhou`, () => {
    render(
      <AdminView session={sess()} payload={null} errorHint="erro-remoto" />,
    );
    expect(
      screen.getByText(/Erro ao chamar `\/api\/admin\/users`/i),
    ).toBeInTheDocument();
    expect(screen.getByText(`erro-remoto`)).toBeInTheDocument();
  });

  it(`ecoar JSON formatado quando tudo corre bem`, () => {
    const body = { users: [], ping: true };
    render(
      <AdminView session={sess()} payload={body} errorHint={null} />,
    );
    expect(screen.getByText(/Ligação à API concedida/i)).toBeInTheDocument();
    expect(
      document.querySelector(`pre`)?.textContent?.replace(/\s+/g, ``),
    ).toMatch(`"ping":true`);
  });
});
