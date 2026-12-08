/**
 * @file 画面から入力された文字列を、チェーンの読み取りに使う値へ検証して変換する。
 */
import { isAddress, type Address, type BlockTag } from "viem";

/** 読み取りの基準にするブロックの指定。番号かタグのどちらかを持つ。 */
export type BlockRef = { blockNumber: bigint } | { blockTag: BlockTag };

const BLOCK_TAGS: readonly BlockTag[] = ["latest", "earliest", "pending", "safe", "finalized"];
const BLOCK_NUMBER_PATTERN = /^(\d+|0x[0-9a-fA-F]+)$/;

/**
 * ブロックの入力を解釈する。
 *
 * @param input 10 進数・16 進数のブロック番号、またはブロックタグ
 * @returns ブロックの指定
 * @throws {Error} どちらの形式でもない場合
 */
export const parseBlock = (input: string): BlockRef => {
  const value = input.trim();
  const blockTag = BLOCK_TAGS.find((tag) => tag === value);
  if (blockTag) return { blockTag };
  if (BLOCK_NUMBER_PATTERN.test(value)) return { blockNumber: BigInt(value) };
  throw new Error(`ブロックの指定が正しくありません: "${input}"`);
};

/**
 * アドレスの入力を検証する。大文字と小文字が混在する場合は、チェックサムも検証する。
 *
 * @param input 0x で始まるアドレス
 * @returns 検証済みのアドレス
 * @throws {Error} アドレスの形式かチェックサムが正しくない場合
 */
export const parseAddress = (input: string): Address => {
  const value = input.trim();
  const hex = value.slice(2);
  const candidate = hex === hex.toUpperCase() ? `0x${hex.toLowerCase()}` : value;
  if (value.startsWith("0x") && isAddress(candidate)) return candidate;
  throw new Error(`アドレスの形式が正しくありません: "${input}"`);
};
