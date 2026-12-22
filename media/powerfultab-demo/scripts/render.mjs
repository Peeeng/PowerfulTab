import { spawnSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { finalize } from "./finalize.mjs";
const coreOnly = process.argv.includes("--core-only");
const project = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = resolve(project, "../../release/demo/v0.1.21");
await mkdir(resolve(output, "core"), { recursive: true });
await mkdir(resolve(output, "browser"), { recursive: true });
const cli = resolve(project, "node_modules/.bin/remotion");
const images = [
  ["01-Organize", "01-organize"],
  ["02-Search", "02-search"],
  ["03-Dedupe", "03-dedupe"],
  ["04-Cleanup", "04-cleanup"],
  ["05-Theme", "05-theme"],
  ["06-Sidepanel", "06-sidepanel"],
];
const run = (args) => {
  const r = spawnSync(cli, args, { cwd: project, stdio: "inherit" });
  if (r.status !== 0) throw new Error(`Remotion 导出失败：${args.join(" ")}`);
};
for (const [id, file] of images)
  run([
    "still",
    id,
    resolve(output, `core/${file}.png`),
    "--image-format=png",
    "--log=error",
  ]);
if (!coreOnly) {
  for (const [id, file] of images)
    run([
      "still",
      `Browser-${id.slice(3)}`,
      resolve(output, `browser/${file}.png`),
      "--image-format=png",
      "--log=error",
    ]);
  run([
    "render",
    "PowerfulTabDemo",
    resolve(output, "powerfultab-demo.mp4"),
    "--codec=h264",
    "--crf=18",
    "--pixel-format=yuv420p",
    "--concurrency=4",
    "--log=error",
  ]);
  run([
    "still",
    "PowerfulTabDemo",
    resolve(output, "video-cover.png"),
    "--frame=180",
    "--image-format=png",
    "--log=error",
  ]);
}
await finalize(output, { coreOnly });
console.log(`效果图与视频已生成：${output}`);
