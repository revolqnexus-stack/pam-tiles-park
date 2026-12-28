import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Python analysis engine and its upstream checkout live in their own private repos
    "visualiser-engine/**",
    "upstream-vtvs/**",
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Local scratch work, not part of the site
    ".shots/**",
    "research/**",
    "public/saniwares/**",
  ]),
]);

export default eslintConfig;
