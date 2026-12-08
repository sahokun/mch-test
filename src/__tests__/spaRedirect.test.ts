/**
 * @file GitHub Pages 向けの SPA の復元処理（index.html 内のスクリプト）を検証する。
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";

/** index.html に直接書かれた（src 属性を持たない）復元スクリプトの本文。 */
const redirectScript = (() => {
  const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
  const match = html.match(/<script type="text\/javascript">([\s\S]*?)<\/script>/);
  if (!match?.[1]) throw new Error("index.html に復元スクリプトが無い");
  return match[1];
})();

/**
 * 指定した URL を開いたものとして復元スクリプトを実行する。
 *
 * @param url 開いた URL
 * @returns 書き換え後のパス。書き換えが無ければ null
 */
const runRedirect = (url: string): string | null => {
  const replaceState = vi.fn<(state: null, title: null, path: string) => void>();
  const { pathname, search } = new URL(url);
  new Function("window", redirectScript)({
    location: { pathname, search },
    history: { replaceState },
  });
  return replaceState.mock.calls[0]?.[2] ?? null;
};

describe("SPA の復元スクリプト", () => {
  it("サブパス配下で p があるとき、区切りの / を保ってパスを復元する", () => {
    const path = runRedirect("https://example.test/nupper-kun-web/?p=balance-checker");

    expect(path).toBe("/nupper-kun-web/balance-checker");
  });

  it("p が無いとき、パスを書き換えない", () => {
    const path = runRedirect("https://example.test/nupper-kun-web/");

    expect(path).toBeNull();
  });
});
