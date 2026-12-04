import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { runInNewContext } from "node:vm";
import test from "node:test";
import ts from "typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const bundle = JSON.parse(readFileSync(resolve(root, "vendor/threeui/predictive-arc.json"), "utf8"));
const rendererFile = bundle.files.find(file => file.path.endsWith("/dataPixelArcRenderer.ts"));
const require = createRequire(import.meta.url);
const packageRoot = dirname(require.resolve("@designcodeio/threeui/package.json"));
const packaged = await import(pathToFileURL(resolve(packageRoot, "lib-dist/shaders/data-pixel-arc/dataPixelArcRenderer.js")));

test("all 16 registered source files retain their supplied SHA-256 hashes", () => {
  assert.equal(bundle.files.length, 16);
  for (const file of bundle.files) {
    assert.equal(createHash("sha256").update(file.code).digest("hex"), file.sha256, file.path);
  }
  assert.equal(rendererFile.sha256, "65bdfb98424996d935923f39f163e1667f0bc2b8faa458d900f4450beabba0eb");
  assert.equal(readFileSync(resolve(root, "src/vendor/threeui/dataPixelArcRenderer.ts"), "utf8"), rendererFile.code);
});

function instrumentCanvas() {
  const calls = [];
  const context = {
    globalAlpha: 1,
    fillStyle: "#000000",
    setTransform(...values) { calls.push(["transform", ...values]); },
    createLinearGradient(...values) {
      const gradient = { values, stops: [], addColorStop(...stop) { this.stops.push(stop); } };
      return gradient;
    },
    fillRect(...rect) { calls.push([this.fillStyle, this.globalAlpha, ...rect]); },
  };
  return { calls, width: 0, height: 0, getContext: () => context };
}

test("installed Data Pixel renderer produces the exact registered drawing commands", () => {
  const compiled = ts.transpileModule(rendererFile.code, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const originalWindow = globalThis.window;
  try {
    for (const ratio of [1, 2, 3]) {
      globalThis.window = { devicePixelRatio: ratio };
      const source = { exports: {}, window: globalThis.window };
      runInNewContext(compiled, source);
      assert.equal(JSON.stringify(source.exports.DATA_PIXEL_ARC_DEFAULTS), JSON.stringify(packaged.DATA_PIXEL_ARC_DEFAULTS));
      for (const [width, height] of [[1440, 900], [768, 1024], [390, 844]]) {
        for (const mode of ["dark", "light"]) {
          const options = { ...packaged.DATA_PIXEL_ARC_DEFAULTS, mode, speed: 1, hue: 0, saturation: 1, brightness: 1 };
          const exactCanvas = instrumentCanvas();
          const packageCanvas = instrumentCanvas();
          const exact = source.exports.createDataPixelArcRenderer(exactCanvas, () => options);
          const actual = packaged.createDataPixelArcRenderer(packageCanvas, () => options);
          exact.resize(width, height);
          actual.resize(width, height);
          for (let frame = 0; frame < 4; frame++) { exact.render(); actual.render(); }
          assert.equal(packageCanvas.width, exactCanvas.width);
          assert.equal(packageCanvas.height, exactCanvas.height);
          assert.equal(JSON.stringify(packageCanvas.calls), JSON.stringify(exactCanvas.calls), `${width}×${height}, DPR ${ratio}, ${mode}`);
        }
      }
    }
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});
