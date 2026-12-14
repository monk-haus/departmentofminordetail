import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: { "@next/next/no-img-element": "off" },
  },
  {
    files: ["hooks/useMountEffect.ts"],
    rules: { "react-hooks/exhaustive-deps": "off" },
  },
  globalIgnores(["**/.wrangler/**", ".next/**", "out/**", "build/**", "next-env.d.ts", "studio/dist/**", "studio/.sanity/**", "studio/node_modules/**"]),
]);

export default eslintConfig;
