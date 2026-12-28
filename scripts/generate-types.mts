import { execFileSync } from "node:child_process";
import { writeFile } from "node:fs/promises";

const npm = process.env.npm_execpath;
if (!npm) throw new Error("Run npm run db:types from the linked checkout.");

// Capture stdout separately so a CLI failure cannot truncate the last good types.
const types = execFileSync(
  process.execPath,
  [
    npm,
    "exec",
    "--yes",
    "--",
    "supabase@3.8.0",
    "gen",
    "types",
    "--remote",
    "--schema",
    "public",
  ],
  { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] },
);

if (
  !types.trimStart().startsWith("export type Json") ||
  !types.includes("export type Database") ||
  !types.includes("save_run:") ||
  !types.includes("admin_users:")
) {
  throw new Error("Unexpected Supabase schema. Check the linked project.");
}

await writeFile(new URL("../src/types/database.ts", import.meta.url), types);
