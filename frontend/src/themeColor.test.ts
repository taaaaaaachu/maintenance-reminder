import { describe, expect, it } from "vitest";
import viteConfig from "../vite.config.ts?raw";
import indexHtml from "../index.html?raw";

// manifest は vite.config.ts の VitePWA に、HTML のテーマカラーは index.html に書いてある。
// 片方だけ変えるとアドレスバーとインストール後のアプリで色が食い違うので、一致を確かめる。
describe("テーマカラー", () => {
  it("manifest の theme_color と index.html の theme-color をそろえる", () => {
    const themeColor = /theme_color: "(#[0-9a-f]{6})"/i.exec(viteConfig)?.[1];
    expect(themeColor).toBeDefined();
    expect(indexHtml).toContain(`<meta name="theme-color" content="${themeColor}" />`);
  });
});
