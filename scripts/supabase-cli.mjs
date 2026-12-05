import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const SUPABASE_BIN = resolve("node_modules/supabase/dist/supabase.js");

export function resolveRemoteFlag(allowLinkedFallback = false) {
  const dbUrl = (process.env.SUPABASE_DB_URL || process.env.NEXT_SUPABASE_DB_URL || "").trim();
  if (dbUrl) {
    if (!/^postgres(ql)?:\/\//i.test(dbUrl)) {
      console.error("SUPABASE_DB_URL in .env.local must start with postgresql://");
      process.exit(1);
    }
    return `--remote=${dbUrl}`;
  }

  const projectRef = (process.env.SUPABASE_PROJECT_REF ?? "").trim();
  if (/^[a-z0-9]{20}$/.test(projectRef)) {
    return `--remote=${projectRef}`;
  }
  if (allowLinkedFallback) return "--remote";

  console.error("Set SUPABASE_DB_URL (recommended) or SUPABASE_PROJECT_REF in .env.local.");
  process.exit(1);
}

export function runSupabase(args, captureStdout = false) {
  const result = spawnSync(process.execPath, [SUPABASE_BIN, ...args], {
    encoding: "utf8",
    stdio: captureStdout ? ["inherit", "pipe", "inherit"] : "inherit",
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
  return result.stdout ?? "";
}
