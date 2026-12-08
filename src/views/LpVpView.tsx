/**
 * @file WETH/MCHC の LP の内訳と VP を表示する画面。
 */
import React, { useState, useEffect } from "react";
import {
  MCHC_ADDRESS,
  POLYGON_RPC_URL,
  WETH_ADDRESS,
  WETH_MCHC_PAIR_ADDRESS,
} from "../config/contracts";
import { describeLpValue } from "../utils/amount";
import { createChainClient, readPool } from "../utils/chain";

/**
 * 表示時にプールを 1 回読み取り、LP の内訳と VP を表示する。
 *
 * @returns 画面の要素
 */
export default function LpVpView() {
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    const showPool = async () => {
      const { wethBalance, mchcBalance, totalSupply } = await readPool(
        createChainClient(POLYGON_RPC_URL),
        { weth: WETH_ADDRESS, mchc: MCHC_ADDRESS, pair: WETH_MCHC_PAIR_ADDRESS },
      );
      setLines(describeLpValue(wethBalance, mchcBalance, totalSupply));
    };

    showPool();
  }, []);

  return (
    <div>
      <h1>10 * 110.5 * √(MCHC/ETH)</h1>
      <hr />
      <div>
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  );
}
