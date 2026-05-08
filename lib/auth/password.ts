import * as bcrypt from "bcryptjs";

const COST = 10;

export async function hashPassword(plain: string): Promise<string> {
  const salt = await bcrypt.genSalt(COST);
  return bcrypt.hash(plain, salt);
}

export async function verifyPasswordHash(
  plain: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
