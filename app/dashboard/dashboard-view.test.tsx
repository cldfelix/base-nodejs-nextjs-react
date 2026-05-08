/** @jest-environment jsdom */

import { render, screen } from "@testing-library/react";

import DashboardView from "./dashboard-view";

const session = {
  email: `ana@demo.pt`,
  roleSlug: `member`,
  permissions: [`user:read`, `user:manage`],
  sub: `dash-1`,
};

describe(`DashboardView`, () => {
  it(`mostra contexto e navegação cruzada RBAC`, () => {
    render(<DashboardView session={session} />);

    expect(screen.getByText(session.email)).toBeInTheDocument();
    expect(screen.getByText(session.roleSlug)).toBeInTheDocument();
    expect(
      screen.getByRole(`link`, { name: /consultas/i }),
    ).toHaveAttribute(`href`, `/consultas`);
    expect(screen.getByRole(`link`, { name: /admin/i })).toHaveAttribute(
      `href`,
      `/admin`,
    );
  });
});
