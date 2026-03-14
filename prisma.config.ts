import "dotenv/config";
import { defineConfig, env } from "prisma/config";

const databaseProvider = process.env.DATABASE_PROVIDER === "sqlite" ? "sqlite" : "postgresql";

export default defineConfig({
  datasource: {
    url: env("DATABASE_URL")
  },
  schema: databaseProvider === "sqlite" ? "prisma/schema.sqlite.prisma" : "prisma/schema.prisma",
  migrations: {
    seed: "tsx prisma/seed.ts"
  }
});
