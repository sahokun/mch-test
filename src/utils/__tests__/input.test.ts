/**
 * @file 入力の検証と変換のテスト。
 */
import { describe, expect, it } from "vitest";
import { parseAddress, parseBlock } from "../input";

const CHECKSUMMED = "0xee7666aACAEFaa6efeeF62ea40176d3eB21953B9";

describe("parseBlock", () => {
  it("ブロックタグのとき、タグとして返す", () => {
    expect(parseBlock("latest")).toEqual({ blockTag: "latest" });
  });

  it("10 進数と 16 進数のとき、ブロック番号として返す", () => {
    expect([parseBlock(" 16 "), parseBlock("0x10")]).toEqual([
      { blockNumber: 16n },
      { blockNumber: 16n },
    ]);
  });

  it("空文字や文章のとき、失敗する", () => {
    expect(() => parseBlock("")).toThrow("ブロックの指定");
    expect(() => parseBlock("Invalid API Key")).toThrow("ブロックの指定");
  });
});

describe("parseAddress", () => {
  it("チェックサムが正しいとき、そのまま返す", () => {
    expect(parseAddress(CHECKSUMMED)).toBe(CHECKSUMMED);
  });

  it("すべて大文字のとき、小文字にして返す", () => {
    const upper = `0x${CHECKSUMMED.slice(2).toUpperCase()}`;

    expect(parseAddress(upper)).toBe(CHECKSUMMED.toLowerCase());
  });

  it("チェックサムが誤っているとき、失敗する", () => {
    expect(() => parseAddress(CHECKSUMMED.replace("aA", "Aa"))).toThrow("アドレスの形式");
  });
});
