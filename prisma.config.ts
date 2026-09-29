import "dotenv/config";
import { defineConfig } from "prisma/config";

// DIRECT_URL (porta 5432) é usada pelo CLI em migrações; o runtime usa DATABASE_URL (pooler).
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL,
  },
});
