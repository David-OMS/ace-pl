import { resolveRemoteFlag, runSupabase } from "./supabase-cli.mjs";

const remoteFlag = resolveRemoteFlag(true);
runSupabase(["db", "push", remoteFlag, ...process.argv.slice(2)]);
