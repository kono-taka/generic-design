// 依存なしのビルド: @import を展開して dist/ に1ファイルにまとめる
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
function inline(file) {
  const src = readFileSync(file, "utf8");
  return src.replace(/@import\s+"(\.\/[^"]+)";/g, (_, rel) => inline(join(dirname(file), rel)));
}
const banner = `/*! Generic Design v${pkg.version} | https://github.com/kono-taka/generic-design */\n`;
const css = banner + inline("src/index.css");
const min = banner + css.slice(banner.length)
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\s+/g, " ")
  .replace(/\s*([{}:;,>])\s*/g, "$1")
  .replace(/;}/g, "}")
  .trim() + "\n";
mkdirSync("dist", { recursive: true });
writeFileSync("dist/generic-design.css", css);
writeFileSync("dist/generic-design.min.css", min);
for (const f of ["tokens.css", "base.css", "components.css", "tailwind.css", "tokens.js"]) copyFileSync(`src/${f}`, `dist/${f}`);
writeFileSync("dist/generic-design.js", readFileSync("src/nav.js", "utf8").replace("/*! Generic Design —", `/*! Generic Design v${pkg.version} —`));
console.log(`built v${pkg.version}: ${css.length} bytes (min ${min.length})`);
