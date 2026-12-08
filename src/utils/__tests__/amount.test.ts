/**
 * @file 数量と LP の計算のテスト。入力は Polygon のブロックで実際に読める大きさの値を使う。
 */
import { describe, expect, it } from "vitest";
import { describeLpValue, toTokenAmount } from "../amount";

const WETH_BALANCE = 20066817410473750198n;
const MCHC_BALANCE = 12048913978480850002730791n;
const TOTAL_SUPPLY = 13465389130523308054301n;

describe("toTokenAmount", () => {
  it("有効数字が 20 桁を超えるとき、20 桁に丸める", () => {
    expect(toTokenAmount(MCHC_BALANCE, 18)).toBe("12048913.978480850003");
  });

  it("残高が 0 のとき、0 を返す", () => {
    expect(toTokenAmount(0n, 6)).toBe("0");
  });
});

describe("describeLpValue", () => {
  it("プールの残高から、1LP・100LP の内訳と VP を返す", () => {
    expect(describeLpValue(WETH_BALANCE, MCHC_BALANCE, TOTAL_SUPPLY)).toEqual([
      "1LP = 0.001490ETH+894.8062MCHC",
      "100LP = 0.1490ETH+89480.62MCHC",
      "100LP VP = 894806",
    ]);
  });
});
