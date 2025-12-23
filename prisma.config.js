// prisma.config.ts
import "dotenv/config"; // Loads .env file (make sure dotenv is installed)

import { defineConfig, env } from "prisma/config"; // Correct import: "prisma/config" (no @)

export default defineConfig({
  schema: "prisma/schema.prisma", // Adjust if your schema is elsewhere (e.g., just "schema.prisma")
  datasource: {
    url: env("DATABASE_URL"), // Type-safe env helper (recommended)
    // Or fallback: process.env.DATABASE_URL!
  },
});