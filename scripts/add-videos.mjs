// Converts every video in raw/ into a web-friendly MP4 in videos/
// and adds any new ones to videos.js. Safe to run again and again:
// already-converted videos are skipped and your edits to videos.js are kept.
//
// Usage:  npm run videos

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ffmpeg from "ffmpeg-static";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rawDir = path.join(root, "raw");
const outDir = path.join(root, "videos");
const manifestPath = path.join(root, "videos.js");

const VIDEO_EXT = /\.(mov|mp4|m4v|3gp|avi|mkv|webm)$/i;

function readManifest() {
  if (!fs.existsSync(manifestPath)) return [];
  const text = fs.readFileSync(manifestPath, "utf8");
  const json = text.slice(text.indexOf("["), text.lastIndexOf("]") + 1);
  return JSON.parse(json);
}

function writeManifest(list) {
  const header =
    "// The list of wow-ers shown on the site.\n" +
    "// Edit \"name\" and \"caption\" freely. Run `npm run videos` to add new clips from raw/.\n";
  fs.writeFileSync(manifestPath, header + "window.VIDEOS = " + JSON.stringify(list, null, 2) + ";\n");
}

fs.mkdirSync(outDir, { recursive: true });
const manifest = readManifest();
const known = new Set(manifest.map((v) => v.file));

const raws = fs.existsSync(rawDir) ? fs.readdirSync(rawDir).filter((f) => VIDEO_EXT.test(f)).sort() : [];
if (raws.length === 0) console.log("No videos found in raw/. Drop some in and run again!");

let added = 0;
for (const f of raws) {
  const base = path.parse(f).name.replace(/[^\w-]+/g, "_");
  const rel = `videos/${base}.mp4`;
  const out = path.join(root, rel);

  if (!fs.existsSync(out)) {
    console.log(`Converting ${f} ...`);
    const r = spawnSync(
      ffmpeg,
      [
        "-y", "-loglevel", "error",
        "-i", path.join(rawDir, f),
        // Max 720px tall, even dimensions; H.264 + AAC plays in every browser.
        "-vf", "scale=-2:'min(720,ih)'",
        "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "128k",
        "-movflags", "+faststart",
        out,
      ],
      { stdio: "inherit" }
    );
    if (r.status !== 0) {
      console.error(`  ✗ Failed to convert ${f}`);
      continue;
    }
  }

  if (!known.has(rel)) {
    manifest.push({ file: rel, name: "Mystery Wow-er", caption: "" });
    known.add(rel);
    added++;
    console.log(`  + added ${rel}`);
  }
}

writeManifest(manifest);
console.log(`\nDone! ${added} new, ${manifest.length} total. Now fill in names in videos.js.`);
