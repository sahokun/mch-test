/**
 * @file 画面の表示のテスト。チェーンの読み取りは差し替える。
 */
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import BalanceChecker from "../views/BalanceChecker";
import LpVpView from "../views/LpVpView";

vi.mock(import("../utils/chain"), () => ({
  createChainClient: () =>
    ({
      getChainId: async () => 137,
      getBalance: async () => 1500000000000000000n,
    }) as never,
  readTokenBalance: async () => ({ symbol: "MCHC", decimals: 18, balance: 2000000000000000000n }),
  readPool: async () => ({ wethBalance: 1n, mchcBalance: 1000n, totalSupply: 100n }),
}));

afterEach(cleanup);

describe("BalanceChecker", () => {
  it("Get Balance を押すと、ネイティブと ERC20 の残高を出力する", async () => {
    render(<BalanceChecker />);

    fireEvent.click(screen.getByRole("button", { name: "Get Balance" }));

    expect(await screen.findByText(/Balance MCHC:\s*2$/)).toBeInTheDocument();
    expect(screen.getByText(/Balance POL:\s*1\.5$/)).toBeInTheDocument();
  });

  it("ブロックの指定が誤っているとき、理由を出力する", async () => {
    render(<BalanceChecker />);
    fireEvent.change(screen.getByDisplayValue("latest"), { target: { value: "abc" } });

    fireEvent.click(screen.getByRole("button", { name: "Get Balance" }));

    expect(await screen.findByText(/ブロックの指定が正しくありません/)).toBeInTheDocument();
  });
});

describe("LpVpView", () => {
  it("プールを読み取ると、100LP の VP を表示する", async () => {
    render(<LpVpView />);

    expect(await screen.findByText("100LP VP = 10000")).toBeInTheDocument();
  });
});
