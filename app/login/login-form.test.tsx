/** @jest-environment jsdom */

const pushMock = jest.fn();
const refreshMock = jest.fn();

jest.mock(`next/navigation`, () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
}));

import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { LoginForm } from "./login-form";

describe(`<LoginForm />`, () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    pushMock.mockReset();
    refreshMock.mockReset();
    jest.clearAllMocks();
  });

  it(`publica erro amigável para credenciais recusadas`, async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: jest.fn(async () => ({ error: `Credenciais inválidas.` })),
    }) as unknown as typeof fetch;

    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/correio eletrónico/i), {
      target: { value: `nope@test.dev` },
    });
    fireEvent.change(screen.getByLabelText(/^Palavra-passe$/i), {
      target: { value: `senha-fraca` },
    });
    fireEvent.click(screen.getByRole(`button`, { name: /continuar/i }));

    expect(await screen.findByText(/credenciais inválidas/i)).toBeInTheDocument();
  });

  it(`captura falhas de rede`, async () => {
    global.fetch = jest.fn(() =>
      Promise.reject(new Error(`boom`)),
    ) as unknown as typeof fetch;

    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/correio eletrónico/i), {
      target: { value: `bom@test.dev` },
    });
    fireEvent.change(screen.getByLabelText(/^Palavra-passe$/i), {
      target: { value: `okoko` },
    });
    fireEvent.click(screen.getByRole(`button`, { name: /continuar/i }));

    expect(await screen.findByText(/não foi possível/i)).toBeInTheDocument();
  });

  it(`avança para o painel após autenticação aceite`, async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn(async () => ({ token: `stub` })),
    }) as unknown as typeof fetch;

    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/correio eletrónico/i), {
      target: { value: `ok@test.dev` },
    });
    fireEvent.change(screen.getByLabelText(/^Palavra-passe$/i), {
      target: { value: `pw` },
    });
    fireEvent.click(screen.getByRole(`button`, { name: /continuar/i }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith(`/dashboard`);
    });
    expect(refreshMock).toHaveBeenCalled();
  });

  it(`mensagem alternativa quando a API omitir erro descritível`, async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: jest.fn(async () => ({ error: 418 })),
    }) as unknown as typeof fetch;

    render(<LoginForm />);

    fireEvent.change(screen.getByLabelText(/correio eletrónico/i), {
      target: { value: `oops@test.dev` },
    });
    fireEvent.change(screen.getByLabelText(/^Palavra-passe$/i), {
      target: { value: `z` },
    });
    fireEvent.click(screen.getByRole(`button`, { name: /continuar/i }));

    expect(await screen.findByText(/falha no login/i)).toBeInTheDocument();
  });

  it(`alterna visibilidade da palavra-passe`, () => {
    render(<LoginForm />);

    const password = screen.getByLabelText(/^Palavra-passe$/i);

    expect(password).toHaveAttribute(`type`, `password`);

    const toggle = screen.getByRole(`button`, {
      name: /mostrar palavra-passe/i,
    });
    fireEvent.click(toggle);

    expect(password).toHaveAttribute(`type`, `text`);

    fireEvent.click(
      screen.getByRole(`button`, { name: /ocultar palavra-passe/i }),
    );

    expect(password).toHaveAttribute(`type`, `password`);
    expect(screen.getByRole(`button`, { name: /mostrar palavra-passe/i }))
      .toBeInTheDocument();
  });
});
