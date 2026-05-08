import {
  CredentialsInvalidError,
  ForbiddenError,
  UnauthorizedError,
  assertPermissions,
  resolveAuthTokenFromRequest,
} from "./authorize";
import { AUTH_SESSION_COOKIE } from "./constants";

describe("authorize", () => {
  it("Bearer lê várias capitalizações e ignora valores vazios", () => {
    const bearer = resolveAuthTokenFromRequest(
      new Headers({ Authorization: "Bearer abc.def" }),
    );
    expect(bearer).toBe("abc.def");

    const lower = resolveAuthTokenFromRequest(
      new Headers({ Authorization: "bearer outro" }),
    );
    expect(lower).toBe("outro");

    expect(
      resolveAuthTokenFromRequest(new Headers()),
    ).toBeUndefined();
  });

  it("prioriza Bearer sobre cookie", () => {
    const v = resolveAuthTokenFromRequest(
      new Headers({ Authorization: `Bearer apenas-bearer`, cookie: "" }),
      () => "via-cookie",
    );
    expect(v).toBe("apenas-bearer");
  });

  it("lê JWT do cookie texto simples ou `{ value }`", () => {
    const stringCookie = resolveAuthTokenFromRequest(
      new Headers(),
      (k: string) => (k === AUTH_SESSION_COOKIE ? "plain-jwt" : undefined),
    );
    expect(stringCookie).toBe("plain-jwt");

    const objectCookie = resolveAuthTokenFromRequest(
      new Headers(),
      (k) =>
        k === AUTH_SESSION_COOKIE
          ? { value: `obj.` }
          : undefined,
    );
    expect(objectCookie).toBe(`obj.`);

    expect(resolveAuthTokenFromRequest(new Headers(), () => null)).toBeUndefined();
  });

  it("assertPermissions não falha quando nada é exigido", () => {
    expect(() => assertPermissions([], [])).not.toThrow();
  });

  it("assertPermissions falha quando falta permissão", () => {
    expect(() => assertPermissions(["a"], ["x"])).toThrow(
      ForbiddenError,
    );
    expect(() => assertPermissions([], ["adm"])).toThrow(
      ForbiddenError,
    );

    assertPermissions(["adm"], ["adm"]);
  });

  it("Credenciais inválidas especializadas estendem `UnauthorizedError`", () => {
    const credential = new CredentialsInvalidError();

    expect(credential).toBeInstanceOf(UnauthorizedError);
    expect(credential.statusCode).toBe(401);
    expect(credential.message).toMatch(/credenciais/i);
  });

  it("`UnauthorizedError` aceita texto customizado", () => {
    const custom = new UnauthorizedError("mensagem");
    expect(custom.message).toBe("mensagem");
    expect(custom.statusCode).toBe(401);
  });
});
