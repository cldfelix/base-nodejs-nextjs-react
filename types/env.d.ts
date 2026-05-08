declare namespace NodeJS {
  interface ProcessEnv {
    DATABASE_URL: string | undefined;
    JWT_SECRET: string | undefined;
    JWT_EXPIRES_IN?: string | undefined;
    JWT_COOKIE_MAX_AGE?: string | undefined;
    NODE_ENV: "development" | "production" | "test" | undefined;
  }
}
