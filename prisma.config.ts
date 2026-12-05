import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Plain process.env (not Prisma's env()) so `prisma generate` still works
    // during a build where the database isn't connected yet.
    url: process.env.DATABASE_URL ?? "",
  },
});
