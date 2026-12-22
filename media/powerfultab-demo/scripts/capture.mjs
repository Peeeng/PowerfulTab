import { chromium } from "playwright-core";
import {
  mkdir,
  writeFile,
  readFile,
  access,
  copyFile,
  readdir,
} from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import ffmpeg from "@ffmpeg-installer/ffmpeg";
import sharp from "sharp";
import { samples, windowSamples, sampleFor, sampleHtml } from "./fixtures.mjs";
const project = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const root = resolve(project, "../..");
const tmp = resolve(root, ".codex/tmp/remotion-demo");
const output = resolve(project, "public/captures");
await mkdir(tmp, { recursive: true });
await mkdir(output, { recursive: true });
const cache = resolve(homedir(), ".cache/puppeteer/chrome");
const cachedVersions = await readdir(cache).catch(() => []);
const candidates = [
  process.env.DEMO_CHROME,
  ...cachedVersions
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
    .map((version) =>
      resolve(
        cache,
        version,
        "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
      ),
    ),
];
let executablePath;
for (const candidate of candidates.filter(Boolean)) {
  try {
    await access(candidate);
    executablePath = candidate;
    break;
  } catch {}
}
if (!executablePath)
  throw new Error("请设置 DEMO_CHROME 为独立测试版 Chromium 可执行文件路径。");
// 只启动独立配置；不连接任何已有浏览器，也不读取用户配置。
const context = await chromium.launchPersistentContext(
  resolve(tmp, `profile-${Date.now()}`),
  {
    executablePath,
    headless: true,
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    args: [
      `--disable-extensions-except=${root}/dist`,
      `--load-extension=${root}/dist`,
      "--no-first-run",
      "--disable-sync",
      "--disable-background-networking",
      "--password-store=basic",
    ],
  },
);
const cursorTracks = {};
const attached = new Set();
let activePointerTrack = null;
const faviconPng = new Map();
for (const sample of samples) {
  const host = new URL(sample[0]).hostname;
  if (faviconPng.has(host)) continue;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="14" fill="${sample[3]}"/><text x="32" y="44" font-family="Arial" font-weight="bold" font-size="40" fill="white" text-anchor="middle">${sample[2]}</text></svg>`;
  faviconPng.set(host, await sharp(Buffer.from(svg)).png().toBuffer());
}
const audit = {
  version: JSON.parse(await readFile(resolve(root, "package.json"), "utf8"))
    .version,
  scenarios: [],
  samples: samples.map((s) => ({ url: s[0], title: s[1] })),
};
try {
  await context.route(/^https?:\/\//, async (route) => {
    const u = new URL(route.request().url());
    if (u.pathname === "/__demo-favicon.png") {
      await route.fulfill({
        contentType: "image/png",
        body: faviconPng.get(u.hostname),
      });
      return;
    }
    const fixture = sampleFor(route.request().url());
    if (route.request().resourceType() === "document" && fixture)
      await route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: sampleHtml(fixture),
      });
    else await route.abort();
  });
  const worker =
    context.serviceWorkers()[0] ||
    (await context.waitForEvent("serviceworker"));
  const extensionId = worker.url().split("/")[2];
  const dashboard = await context.newPage();
  await dashboard.goto(`chrome-extension://${extensionId}/index.html`);
  await dashboard.evaluate(async () => {
    await chrome.storage.local.set({
      "powerfultab.settings": {
        language: "zh-CN",
        groupMode: "domain",
        theme: "light",
        minGroupTabs: 3,
        maxGroupCount: 15,
        recentTabCount: 6,
        groupTabSort: "accessed",
        searchHistoryCount: 1,
        searchClearTimeoutSeconds: 0,
      },
    });
  });
  const mainId = await dashboard.evaluate(
    async () => (await chrome.windows.getCurrent()).id,
  );
  await dashboard.evaluate(
    async ({ sets, mainId }) => {
      for (const url of sets[0])
        await chrome.tabs.create({ windowId: mainId, url, active: false });
      for (const urls of sets.slice(1))
        await chrome.windows.create({ url: urls, focused: false });
      for (const tab of await chrome.tabs.query({}))
        if (tab.url === "about:blank") await chrome.tabs.remove(tab.id);
    },
    { sets: windowSamples.map((s) => s.map((i) => samples[i][0])), mainId },
  );
  // 原生 API 创建标签时，首次导航可能早于自动化的路由监听；随后显式填充演示文档。
  await new Promise((r) => setTimeout(r, 2000));
  for (const page of context.pages()) {
    const fixture = sampleFor(page.url());
    if (fixture) {
      await page.goto(page.url());
      await page.waitForLoadState("load");
    }
  }
  await dashboard.bringToFront();
  await dashboard.reload();
  await dashboard.waitForSelector(".powerful-section");
  await new Promise((r) => setTimeout(r, 900));
  const clean = async (page = dashboard) => {
    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement)
        document.activeElement.blur();
      const main = document.querySelector(".powerful-dash__main");
      if (main) main.scrollTop = 0;
    });
  };
  const record = async (name, duration, actions, page = dashboard) => {
    await clean(page);
    if (!attached.has(page)) {
      await page.exposeBinding("__demoRecordPointer", (_, event) => {
        if (activePointerTrack)
          activePointerTrack.events.push({
            ms: Date.now() - activePointerTrack.started,
            x: event.x,
            y: event.y,
            click: event.click,
          });
      });
      attached.add(page);
    }
    await page.evaluate(() => {
      if (window.__demoHasPointer) return;
      window.__demoHasPointer = true;
      document.addEventListener("pointermove", (e) =>
        window.__demoRecordPointer({
          x: e.clientX,
          y: e.clientY,
          click: false,
        }),
      );
      document.addEventListener("pointerdown", (e) =>
        window.__demoRecordPointer({ x: e.clientX, y: e.clientY, click: true }),
      );
    });
    const dir = resolve(tmp, name);
    await mkdir(dir, { recursive: true });
    const cdp = await context.newCDPSession(page);
    const frames = [];
    let stopped = false;
    cdp.on("Page.screencastFrame", (event) => {
      void cdp
        .send("Page.screencastFrameAck", { sessionId: event.sessionId })
        .catch(() => {});
      if (stopped) return;
      frames.push({ data: event.data, time: event.metadata.timestamp });
    });
    await cdp.send("Page.startScreencast", {
      format: "jpeg",
      quality: 95,
      maxWidth: 1280,
      maxHeight: 720,
      everyNthFrame: 3,
    });
    const began = Date.now();
    activePointerTrack = { started: began, events: [] };
    await actions();
    await new Promise((r) =>
      setTimeout(r, Math.max(0, duration * 1000 - (Date.now() - began))),
    );
    cursorTracks[name] = activePointerTrack.events;
    activePointerTrack = null;
    stopped = true;
    await cdp.send("Page.stopScreencast");
    await cdp.detach();
    if (frames.length === 0) throw new Error(`未获得 ${name} 的录制帧`);
    const start = frames[0].time;
    let list = "";
    for (let i = 0; i < frames.length; i++) {
      const file = resolve(dir, `${String(i).padStart(5, "0")}.jpg`);
      await writeFile(file, Buffer.from(frames[i].data, "base64"));
      const length =
        i + 1 < frames.length
          ? Math.max(1 / 60, frames[i + 1].time - frames[i].time)
          : Math.max(1 / 30, duration - (frames[i].time - start));
      list += `file '${file}'\nduration ${length}\n`;
    }
    list += `file '${resolve(dir, `${String(frames.length - 1).padStart(5, "0")}.jpg`)}'\n`;
    const concat = resolve(dir, "frames.txt");
    await writeFile(concat, list);
    const encoded = spawnSync(
      ffmpeg.path,
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        concat,
        "-vf",
        `fps=30,scale=${page.viewportSize().width}:${page.viewportSize().height}`,
        "-t",
        String(duration),
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "15",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        resolve(output, `${name}.mp4`),
      ],
      { stdio: "inherit" },
    );
    if (encoded.status !== 0) throw new Error(`编码失败：${name}`);
    audit.scenarios.push({
      name,
      duration,
      frames: frames.length,
      text: await page.locator("body").innerText(),
    });
    console.log(`已录制 ${name}：${frames.length} 帧，${duration}s`);
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const snap = async (name, page = dashboard) => {
    await clean(page);
    await page.screenshot({ path: resolve(output, `${name}.png`) });
  };
  const recent = dashboard.locator(
    ".powerful-section--recent .powerful-section__head",
  );
  await recent.click();
  await clean();
  await snap("01-organize");
  await record("01-organize", 8, async () => {
    await sleep(1000);
    await dashboard
      .getByRole("button", { name: "一键整理", exact: true })
      .click();
    await dashboard.locator(".powerful-toolbar__hint").waitFor();
    await clean();
    await sleep(1000);
    await snap("01-organize");
  });
  const groups = await dashboard.evaluate(async () =>
    (await chrome.tabGroups.query({})).map((g) => ({
      title: g.title,
      color: g.color,
      windowId: g.windowId,
    })),
  );
  audit.nativeGroups = groups;
  const input = dashboard.getByRole("combobox");
  await record("02-search", 9, async () => {
    await sleep(700);
    await input.click();
    await input.pressSequentially("javascript", { delay: 160 });
    await sleep(1200);
    await clean();
    await snap("02-search");
    await sleep(900);
    await input.fill("twx");
    await sleep(1500);
    await clean();
    await input.fill("");
    await clean();
    await sleep(400);
    await dashboard.locator(".powerful-window-filter__window").first().click();
    await clean();
    await sleep(1400);
    await dashboard.getByRole("button", { name: "全部", exact: true }).click();
    await clean();
  });
  await record("03-dedupe", 8, async () => {
    await sleep(600);
    await dashboard.getByRole("button", { name: "去重", exact: true }).click();
    await dashboard
      .locator("dialog[open] button[type=submit]")
      .filter({ hasText: "去重" })
      .waitFor();
    await sleep(1000);
    await dashboard.locator("button[value=allWindows]").click();
    await sleep(900);
    await snap("03-dedupe");
    await sleep(1500);
    const confirm = dashboard.locator("dialog[open] button[type=submit]");
    if (!(await confirm.isEnabled())) throw new Error("演示去重数量应大于 0");
    await confirm.click();
    await sleep(1400);
    await clean();
  });
  await record("04-cleanup", 8, async () => {
    await sleep(700);
    await dashboard
      .getByRole("button", { name: "清理旧标签", exact: true })
      .click();
    await dashboard.locator("#cleanup-period").waitFor();
    await sleep(700);
    await snap("04-cleanup");
    await sleep(1000);
    await dashboard.locator("#cleanup-period").fill("4");
    await sleep(700);
    await dashboard.locator("#auto-cleanup-enabled").check();
    await sleep(1500);
    // 只预览计划，不开启演示环境以外的定时任务。
    await dashboard.getByRole("button", { name: "取消", exact: true }).click();
    await clean();
  });
  await record("05-theme", 8, async () => {
    await sleep(700);
    await dashboard
      .getByRole("button", { name: "切换到深色", exact: true })
      .click();
    await sleep(700);
    await dashboard.getByRole("button", { name: "设置", exact: true }).click();
    await sleep(800);
    await snap("05-theme");
    await sleep(2000);
    await dashboard.getByRole("button", { name: "取消", exact: true }).click();
    await clean();
    await sleep(800);
  });
  // 捕获当前正式侧边栏入口的窄版视图；外层浏览器位置由 Remotion 合成。
  const side = await context.newPage();
  await side.setViewportSize({ width: 420, height: 680 });
  await side.goto(`chrome-extension://${extensionId}/sidepanel.html`);
  await side.waitForSelector(".powerful-section");
  await sleep(900);
  await side.evaluate(async () => {
    const s = (await chrome.storage.local.get("powerfultab.settings"))[
      "powerfultab.settings"
    ];
    await chrome.storage.local.set({
      "powerfultab.settings": { ...s, theme: "light" },
    });
  });
  await side.reload();
  await side.waitForSelector(".powerful-section");
  await sleep(900);
  const sr = side.locator(".powerful-section--recent .powerful-section__head");
  if (await sr.count()) await sr.click();
  await snap("06-sidepanel", side);
  await side.setViewportSize({ width: 420, height: 680 });
  await record(
    "06-sidepanel",
    8,
    async () => {
      await sleep(900);
      await side.getByRole("combobox").pressSequentially("css", { delay: 220 });
      await sleep(1600);
      await clean(side);
      await sleep(1600);
      await side.getByRole("combobox").fill("");
      await clean(side);
      await sleep(900);
      await snap("06-sidepanel", side);
    },
    side,
  );
  const doc = context
    .pages()
    .find((p) => sampleFor(p.url())?.[1] === "CSS 学习路径 · web.dev");
  if (!doc) throw new Error("未找到示例网页");
  await doc.setViewportSize({ width: 842, height: 720 });
  await doc.screenshot({ path: resolve(output, "sample-page.png") });
  await copyFile(
    resolve(root, "src/assets/icons/icon-128.png"),
    resolve(project, "public/logo.png"),
  );
  await writeFile(
    resolve(output, "cursors.json"),
    JSON.stringify(cursorTracks),
  );
  await writeFile(
    resolve(output, "audit.json"),
    JSON.stringify(audit, null, 2),
  );
  console.log("全部场景捕获完成；只使用独立浏览器和公开示例。");
} finally {
  await context.close();
}
