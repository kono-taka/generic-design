/**
 * JavaScript からトークンを読むための小さな道具（グラフライブラリなど、CSS変数を直接渡せない場所用）。
 *   import { token, chartColors } from "https://cdn.jsdelivr.net/gh/kono-taka/generic-design@1/dist/tokens.js";
 *   token("--gd-accent") // => "#4c6b5d"
 * SVG の fill / stroke には "var(--gd-c-1)" をそのまま渡せるので、まずはそちらを使う。
 */
export function token(name, el = document.documentElement) {
  return getComputedStyle(el).getPropertyValue(name).trim();
}
export const CHART_VARS = ["--gd-c-1", "--gd-c-2", "--gd-c-3", "--gd-c-4", "--gd-c-5", "--gd-c-6", "--gd-c-7", "--gd-c-8"];
export function chartColors() {
  return CHART_VARS.map((v) => token(v));
}
/** CSS変数のまま使う版（SVG/recharts の fill/stroke 用） */
export const chartVars = CHART_VARS.map((v) => `var(${v})`);
/** テーマが変わったら呼ぶ */
export function onThemeChange(cb) {
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  mq.addEventListener("change", cb);
  return () => { mo.disconnect(); mq.removeEventListener("change", cb); };
}
