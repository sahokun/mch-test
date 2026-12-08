/**
 * @file viem を使ったチェーンの読み取り。通信の副作用はこのファイルに集める。
 */
import { createPublicClient, erc20Abi, http, type Address, type PublicClient } from "viem";
import type { BlockRef } from "./input";

/**
 * 指定した RPC を読み取るクライアントを作る。
 *
 * @param rpcUrl JSON-RPC の URL
 * @returns 読み取り専用のクライアント
 */
export const createChainClient = (rpcUrl: string): PublicClient =>
  createPublicClient({ transport: http(rpcUrl) });

/**
 * ERC20 のシンボル・桁数・残高を読み取る。
 *
 * @param client 読み取りに使うクライアント
 * @param token トークンのコントラクト
 * @param account 残高を調べるアドレス
 * @param block 基準のブロック
 * @returns シンボル、桁数、最小単位の残高
 */
export const readTokenBalance = async (
  client: PublicClient,
  token: Address,
  account: Address,
  block: BlockRef,
): Promise<{ symbol: string; decimals: number; balance: bigint }> => {
  const contract = { address: token, abi: erc20Abi, ...block };
  const [symbol, decimals, balance] = await Promise.all([
    client.readContract({ ...contract, functionName: "symbol" }),
    client.readContract({ ...contract, functionName: "decimals" }),
    client.readContract({ ...contract, functionName: "balanceOf", args: [account] }),
  ]);
  return { symbol, decimals, balance };
};

/**
 * WETH/MCHC のプールの残高と、LP の総供給量を最新のブロックで読み取る。
 *
 * @param client 読み取りに使うクライアント
 * @param addresses WETH、MCHC、ペア（LP トークン）のアドレス
 * @returns WETH の残高、MCHC の残高、LP の総供給量
 */
export const readPool = async (
  client: PublicClient,
  addresses: { weth: Address; mchc: Address; pair: Address },
): Promise<{ wethBalance: bigint; mchcBalance: bigint; totalSupply: bigint }> => {
  const { weth, mchc, pair } = addresses;
  const [wethBalance, mchcBalance, totalSupply] = await Promise.all([
    client.readContract({ address: weth, abi: erc20Abi, functionName: "balanceOf", args: [pair] }),
    client.readContract({ address: mchc, abi: erc20Abi, functionName: "balanceOf", args: [pair] }),
    client.readContract({ address: pair, abi: erc20Abi, functionName: "totalSupply" }),
  ]);
  return { wethBalance, mchcBalance, totalSupply };
};
