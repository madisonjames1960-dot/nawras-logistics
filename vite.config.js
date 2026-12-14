import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";

// Every runtime dependency is bundled at startup, so a page rendered during dev never loads a second React.
const NOT_PREBUNDLED = new Set(["react", "react-dom", "@tanstack/react-start", "@tanstack/react-router", "@tanstack/react-router-ssr-query", "tailwindcss-animate", "nitro"]);
const { dependencies } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
const PREBUNDLE = Object.keys(dependencies).filter((name) => !NOT_PREBUNDLED.has(name));

export default defineConfig(({ mode }) => {
  // Reads .env files and the host's environment (Vercel sets these at build time).
  const env = { ...loadEnv(mode, process.cwd(), ""), ...process.env };
  const first = (...names) => names.map((name) => env[name]).find(Boolean) ?? "";

  // Public browser settings. The Supabase URL and anon key are safe to ship to the browser:
  // every table is locked down, and all data goes through the server functions.
  const publicConfig = {
    supabaseUrl: first("VITE_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_URL"),
    supabaseAnonKey: first(
      "VITE_SUPABASE_ANON_KEY",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      "VITE_SUPABASE_PUBLISHABLE_KEY",
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      "SUPABASE_ANON_KEY",
      "SUPABASE_PUBLISHABLE_KEY",
    ),
    googleSignIn: first("VITE_ENABLE_GOOGLE_SIGNIN", "ENABLE_GOOGLE_SIGNIN") === "true",
    emailConfirmation: first("VITE_REQUIRE_EMAIL_CONFIRMATION", "REQUIRE_EMAIL_CONFIRMATION") === "true",
  };

  return {
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    define: { __PUBLIC_CONFIG__: JSON.stringify(publicConfig) },
    optimizeDeps: { include: PREBUNDLE },
    environments: { ssr: { optimizeDeps: { include: PREBUNDLE } } },
    plugins: [tanstackStart({ srcDirectory: "src" }), nitro(), react()],
  };
});
