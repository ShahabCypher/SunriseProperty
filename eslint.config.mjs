import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";
import globals from "globals";

export default defineConfig([
  globalIgnores([
    "**/node_modules/",
    "**/.next/",
    "**/.turbo/",
    "**/dist/",
    "**/next-env.d.ts",
    "apps/api/uploads/",
  ]),

  // Express API and the shared schemas
  {
    files: ["apps/api/**/*.ts", "packages/shared/**/*.ts"],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: { globals: globals.node },
  },

  // Next.js app
  {
    files: ["apps/web/**/*.{ts,tsx,js,mjs}"],
    extends: [nextVitals, nextTs],
    // Absolute, because lint also runs from inside apps/web
    settings: { next: { rootDir: `${import.meta.dirname}/apps/web/` } },
  },

  // A leading underscore marks a deliberately unused name (omitted keys, Express's 4-arg error handler)
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true },
      ],
    },
  },

  // Formatting is Prettier's job
  prettier,
]);
