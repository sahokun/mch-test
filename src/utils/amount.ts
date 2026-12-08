/**
 * @file トークンの数量と LP の価値を計算する純粋関数。
 */
import { Decimal } from "decimal.js";

/** LP の VP を求めるときに、MCHC の数量へ掛ける倍率。 */
const VP_PER_MCHC = 10;
/** まとめて表示する LP の数量。 */
const LP_UNIT = 100;

/**
 * 最小単位の残高を、小数点以下の桁数を反映した表示用の文字列にする。有効数字は decimal.js の既定（20 桁）。
 *
 * @param balance 最小単位の残高
 * @param decimals トークンの小数点以下の桁数
 * @returns 表示用の数量
 */
export const toTokenAmount = (balance: bigint, decimals: number): string =>
  String(new Decimal(balance.toString()).div(new Decimal(10).pow(decimals)));

/**
 * プールの残高と LP の総供給量から、画面に表示する 3 行を作る。WETH・MCHC・LP の桁数は同じ（18）であること。
 *
 * @param wethBalance プールが持つ WETH の残高
 * @param mchcBalance プールが持つ MCHC の残高
 * @param totalSupply LP トークンの総供給量
 * @returns 1LP の内訳、100LP の内訳、100LP の VP
 */
export const describeLpValue = (
  wethBalance: bigint,
  mchcBalance: bigint,
  totalSupply: bigint,
): [string, string, string] => {
  const supply = new Decimal(totalSupply.toString());
  const wethPerLp = new Decimal(wethBalance.toString()).div(supply);
  const mchcPerLp = new Decimal(mchcBalance.toString()).div(supply);
  const mchcPerUnit = mchcPerLp.mul(LP_UNIT);

  return [
    `1LP = ${wethPerLp.toFixed(6)}ETH+${mchcPerLp.toFixed(4)}MCHC`,
    `${LP_UNIT}LP = ${wethPerLp.mul(LP_UNIT).toFixed(4)}ETH+${mchcPerUnit.toFixed(2)}MCHC`,
    `${LP_UNIT}LP VP = ${mchcPerUnit.mul(VP_PER_MCHC).toFixed(0)}`,
  ];
};
