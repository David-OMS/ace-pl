import { mkdirSync, writeFileSync } from "node:fs";

import { resolveRemoteFlag, runSupabase } from "./supabase-cli.mjs";

const remoteFlag = resolveRemoteFlag(false);
const types = runSupabase(["gen", "types", "typescript", remoteFlag, "--schema", "public"], true);

mkdirSync("src/types", { recursive: true });
writeFileSync("src/types/database.ts", types);
console.log("Wrote src/types/database.ts");
