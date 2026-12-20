// makefun-boost-x-r5: validates POSTS.json and copies it to the output dir.
// Entry for make.fun bounty boost-x-daily-20261220-2000 (fee $0).
// The four quote posts boost @makefunai's newest posts; each carries its own
// play code (makefun-violin-tinsel-capsule-1 .. -4) and distinct wording.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const EXPECTED = [
  "https://x.com/Kangmas_Ozan/status/2134764171703288086",
  "https://x.com/Kangmas_Ozan/status/2134764473269506195",
  "https://x.com/Kangmas_Ozan/status/2134764835720344015",
  "https://x.com/Kangmas_Ozan/status/2134765129535463579",
];
// Pool posts these quotes answer, in the same order:
const TARGETS = [
  "2134750474029191537",
  "2134749998021759123",
  "2134561673784774671",
  "2134561356611563936",
];

function validate(posts: unknown): string[] {
  if (!Array.isArray(posts)) throw new Error("posts must be a list");
  if (posts.length < 1 || posts.length > 4) throw new Error("1 to 4 posts");
  const seen = new Set<string>();
  for (const p of posts) {
    if (typeof p !== "string") throw new Error("post address must be text");
    const m = p.match(/^https:\/\/x\.com\/Kangmas_Ozan\/status\/(\d+)$/);
    if (!m) throw new Error(`bad post address: ${p}`);
    if (seen.has(m[1])) throw new Error(`duplicate post: ${p}`);
    seen.add(m[1]);
  }
  return posts as string[];
}

const here = process.env.MAKEFUN_BOT_DIR ?? ".";
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const data = JSON.parse(readFileSync(join(here, "POSTS.json"), "utf8"));
const posts = validate(data.posts);
for (const url of EXPECTED) {
  if (!posts.includes(url)) throw new Error(`missing expected post ${url}`);
}
if (TARGETS.length !== posts.length) throw new Error("target count mismatch");
function summarize(posts: string[]): string {
  const ids = posts.map((p) => p.split("/").pop());
  return `${posts.length} posts [${ids.join(", ")}] answering pool posts [${TARGETS.join(", ")}]`;
}

mkdirSync(out, { recursive: true });
copyFileSync(join(here, "POSTS.json"), join(out, "POSTS.json"));
console.log(`boost-x r5: ${summarize(posts)} validated and copied`);
