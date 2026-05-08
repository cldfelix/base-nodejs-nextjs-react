/** Payload JWT (claims customizadas além do `sub`). */
export type JwtAccessClaims = {
  email: string;
  roleSlug: string;
  permissions: string[];
};
