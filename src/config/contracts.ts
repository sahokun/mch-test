/**
 * @file Polygon 上の対象コントラクトのアドレスと、読み取りに使う RPC の定義。
 */

/** LPVP の画面が読み取りに使う Polygon の RPC。 */
export const POLYGON_RPC_URL = "https://polygon.drpc.org";

/** WETH のトークンコントラクト。 */
export const WETH_ADDRESS = "0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619";

/** MCHC のトークンコントラクト。 */
export const MCHC_ADDRESS = "0xee7666aACAEFaa6efeeF62ea40176d3eB21953B9";

/** QuickSwap の WETH/MCHC ペア。LP トークンのコントラクトであり、プールの残高を持つアドレスでもある。 */
export const WETH_MCHC_PAIR_ADDRESS = "0xe90056B377CbbB477E3950505cCBD8d00B9cDc75";
