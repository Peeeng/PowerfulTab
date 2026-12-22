import { readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";

export async function finalize(output, { coreOnly = false } = {}) {
  for (const folder of coreOnly ? ["core"] : ["core", "browser"]) {
    for (const name of (await readdir(resolve(output, folder))).filter((x) =>
      x.endsWith(".png"),
    )) {
      const file = resolve(output, folder, name);
      const input = await readFile(file);
      await writeFile(
        file,
        await sharp(input)
          .flatten({ background: "#ffffff" })
          .toColourspace("srgb")
          .removeAlpha()
          .png({ palette: false, compressionLevel: 9 })
          .toBuffer(),
      );
    }
  }
  if (!coreOnly) {
    const cover = resolve(output, "video-cover.png");
    await writeFile(
      cover,
      await sharp(await readFile(cover))
        .flatten({ background: "#ffffff" })
        .removeAlpha()
        .png()
        .toBuffer(),
    );
  }
  const names = (await readdir(resolve(output, "core")))
    .filter((x) => x.endsWith(".png"))
    .sort();
  const tiles = await Promise.all(
    names.map(async (name, i) => ({
      input: await sharp(resolve(output, "core", name))
        .resize(640, 400)
        .toBuffer(),
      left: (i % 2) * 640,
      top: Math.floor(i / 2) * 400,
    })),
  );
  await sharp({
    create: { width: 1280, height: 1200, channels: 3, background: "#f3f4f9" },
  })
    .composite(tiles)
    .png()
    .toFile(resolve(output, "overview.png"));
}
