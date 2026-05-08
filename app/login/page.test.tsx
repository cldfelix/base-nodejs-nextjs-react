jest.mock(`next/navigation`, () => ({
  useRouter: () => ({
    push: jest.fn(),
    refresh: jest.fn(),
  }),
}));

import { render, screen } from "@testing-library/react";

import LoginPage from "./page";

describe(`LoginPage`, () => {
  it(`centraliza formulário público`, () => {
    const { container } = render(<LoginPage />);

    expect(
      screen.getByText(/entrar na conta/i),
    ).toBeInTheDocument();

    expect(container.firstElementChild).toHaveClass(
      `flex`,
      `justify-center`,
      `min-h-[70dvh]`,
    );
  });
});
