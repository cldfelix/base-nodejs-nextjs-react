/** @jest-environment node */

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

jest.mock("pg");
jest.mock("drizzle-orm/node-postgres");

import { getDb } from "./database";

const PoolMock = Pool as unknown as jest.MockedClass<typeof Pool>;
const drizzleMock = drizzle as jest.MockedFunction<typeof drizzle>;

describe("getDb", () => {
  const globalWithPool = globalThis as typeof globalThis & {
    DB_POOL?: unknown;
    DRIZZLE?: unknown;
  };

  beforeEach(() => {
    process.env.DATABASE_URL = "postgresql://u:p@localhost:5432/testdb";
    delete globalWithPool.DB_POOL;
    delete globalWithPool.DRIZZLE;
    jest.clearAllMocks();

    drizzleMock.mockReturnValue({
      drizzleInstance: true,
    } as unknown as ReturnType<typeof drizzle>);
  });

  it("lança erro se DATABASE_URL estiver indefinido", () => {
    delete process.env.DATABASE_URL;

    expect(() => getDb()).toThrow(/DATABASE_URL/);
  });

  it("usa connectionString e max ao criar Pool", () => {
    PoolMock.mockImplementation(
      () => ({ end: jest.fn(), query: jest.fn() }) as unknown as InstanceType<
        typeof Pool
      >,
    );

    getDb();

    expect(PoolMock).toHaveBeenCalledWith({
      connectionString: "postgresql://u:p@localhost:5432/testdb",
      max: 10,
    });
  });

  it("reutiliza drizzle e Pool entre chamadas", () => {
    PoolMock.mockImplementation(
      () =>
        ({
          end: jest.fn(),
          query: jest.fn(),
        }) as unknown as InstanceType<typeof Pool>,
    );

    const first = getDb();
    const second = getDb();

    expect(second).toBe(first);
    expect(PoolMock).toHaveBeenCalledTimes(1);
    expect(drizzleMock).toHaveBeenCalledTimes(1);

    expect(drizzleMock).toHaveBeenCalledWith(expect.any(Object), {
      schema: expect.any(Object),
    });
  });

  it("reutiliza Pool existente quando apenas DRIZZLE é limpo", () => {
    const poolInstance = {
      end: jest.fn(),
      query: jest.fn(),
    } as unknown as InstanceType<typeof Pool>;
    PoolMock.mockReturnValue(poolInstance);

    delete globalWithPool.DRIZZLE;
    getDb();

    delete globalWithPool.DRIZZLE;
    getDb();

    expect(PoolMock).toHaveBeenCalledTimes(1);
    expect(drizzleMock).toHaveBeenCalledTimes(2);
  });
});
