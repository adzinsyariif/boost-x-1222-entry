// Boost-X 1222 entry program.
// Copies POSTS.json (the four entered X posts) into the output directory.
// Paths resolve relative to this script, never the caller's cwd, so the
// program behaves identically no matter where it is launched from.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR
  ? resolve(process.env.MAKEFUN_BOT_DIR)
  : scriptDir;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : join(scriptDir, "out");

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const parsed = JSON.parse(raw);
if (!Array.isArray(parsed.posts) || parsed.posts.length === 0) {
  throw new Error("POSTS.json must hold a non-empty posts list");
}
const postUrl = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+$/;
for (const post of parsed.posts) {
  if (typeof post !== "string" || !postUrl.test(post)) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
}
if (new Set(parsed.posts).size !== parsed.posts.length) {
  throw new Error("POSTS.json names the same post twice");
}

mkdirSync(outputDir, { recursive: true });
const payload = JSON.stringify({ posts: parsed.posts }, null, 2) + "\n";
writeFileSync(join(outputDir, "POSTS.json"), payload);
console.log(`wrote ${parsed.posts.length} posts to ${join(outputDir, "POSTS.json")}`);
