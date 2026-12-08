/**
 * @file 指定したチェーン・ブロックの、ネイティブトークンと ERC20 の残高を調べる画面。
 */
import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import axios from "axios";
import { formatEther } from "viem";
import { CHAINS, CHAINS_MAP, CUSTOM_CHAIN_VALUE } from "../config/chains";
import { toTokenAmount } from "../utils/amount";
import { createChainClient, readTokenBalance } from "../utils/chain";
import { parseAddress, parseBlock } from "../utils/input";

/**
 * 残高の問い合わせの入力欄と結果を表示する。
 *
 * @returns 画面の要素
 */
export default function BalanceChecker() {
  const [selectedChainValue, setSelectedChainValue] = useState<string>("");
  const [apiKey, setApiKey] = useState<string>("");
  const [sourceRpc, setSourceRpc] = useState<string>("");
  const [sourceDatetime, setSourceDatetime] = useState<Date>(() => new Date());
  const [blockNumber, setBlockNumber] = useState<string>("latest");
  const [targetAddress, setTargetAddress] = useState<string>("0x9863abbfbb3c5926FAA6338e5F8c324F976e1FE9");
  const [targetTokenAddress, setTargetTokenAddress] = useState<string>(
    "0xee7666aACAEFaa6efeeF62ea40176d3eB21953B9"
  );
  const [isMultiTokenMode, setIsMultiTokenMode] = useState<boolean>(false);
  const [output, setOutput] = useState<string[]>([]);

  const selectedChain =
    selectedChainValue && selectedChainValue !== CUSTOM_CHAIN_VALUE
      ? (CHAINS_MAP[selectedChainValue] ?? null)
      : null;

  const showDatePicker = selectedChain !== null;

  const handleDateChange = (date: Date | null) => {
    if (!date) return;
    date.setHours(
      sourceDatetime.getHours(),
      sourceDatetime.getMinutes(),
      sourceDatetime.getSeconds()
    );
    setSourceDatetime(date);
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const [h, m, s] = e.target.value.split(":").map(Number);
    const updated = new Date(sourceDatetime);
    updated.setHours(h ?? 0, m ?? 0, s ?? 0);
    setSourceDatetime(updated);
  };

  const timeValue = [
    String(sourceDatetime.getHours()).padStart(2, "0"),
    String(sourceDatetime.getMinutes()).padStart(2, "0"),
    String(sourceDatetime.getSeconds()).padStart(2, "0"),
  ].join(":");

  const getTokenAddresses = (): string[] => {
    return targetTokenAddress
      .split('\n')
      .map(addr => addr.trim())
      .filter(addr => addr.length > 0);
  };

  const clearOutput = () => {
    setOutput([]);
  };

  const appendOutput = (text: string) => {
    setOutput((prev) => [...prev, text]);
  };

  const handleChainChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelectedChainValue(value);
    if (value && value !== CUSTOM_CHAIN_VALUE) {
      setSourceRpc(CHAINS_MAP[value]?.defaultRpc ?? "");
    } else if (value === CUSTOM_CHAIN_VALUE) {
      setSourceRpc("");
    }
  };

  const handleSetBlockNumber = async () => {
    if (!selectedChain) return;
    const unixtime = Math.floor(sourceDatetime.getTime() / 1000);
    const url = `https://api.etherscan.io/v2/api?chainid=${selectedChain.chainId}&module=block&action=getblocknobytime&timestamp=${unixtime}&closest=before&apikey=${apiKey}`;
    const res = await axios.get(url);
    setBlockNumber(res.data.result);
  };

  /**
   * 入力の条件で残高を読み取り、結果を 1 行ずつ出力する。
   * 入力の形式が誤っていれば理由を出力して終える。読めないトークンは、その行だけをエラーにする。
   */
  const getBalance = async () => {
    clearOutput();
    let block: ReturnType<typeof parseBlock>;
    let account: ReturnType<typeof parseAddress>;
    try {
      block = parseBlock(blockNumber);
      account = parseAddress(targetAddress);
    } catch (error) {
      appendOutput(`エラー:\t${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    const client = createChainClient(sourceRpc);

    appendOutput(`BlockNumber:\t${blockNumber}`);
    const chainId = await client.getChainId();
    appendOutput(`ChainId:\t${String(chainId)}`);

    const balanceNativeWei = await client.getBalance({ address: account, ...block });
    const nativeSymbol = CHAINS_MAP[String(chainId)]?.nativeSymbol ?? "Native";
    appendOutput(`Balance ${nativeSymbol}:\t${formatEther(balanceNativeWei)}`);

    for (const tokenAddr of getTokenAddresses()) {
      try {
        const { symbol, decimals, balance } = await readTokenBalance(
          client,
          parseAddress(tokenAddr),
          account,
          block,
        );
        appendOutput(`Balance ${symbol}:\t${toTokenAmount(balance, decimals)}`);
      } catch {
        appendOutput(`Balance ERC20:\tエラー（${tokenAddr} はERC20コントラクトではないか存在しません）`);
      }
    }
  };

  return (
    <div>
      <h1>Balance Checker</h1>
      <hr />

      {/* Chain セクション */}
      <div>
        <label>Chain</label>
        <select
          className="form-control input-block"
          value={selectedChainValue}
          onChange={handleChainChange}
        >
          <option value="" disabled>Select chain...</option>
          {CHAINS.map((chain) => (
            <option key={chain.chainId} value={String(chain.chainId)}>
              {chain.name}
            </option>
          ))}
          <option value={CUSTOM_CHAIN_VALUE}>Custom (manual input)</option>
        </select>
      </div>
      <div>
        <label>RPC Endpoint</label>
        <input
          className="form-control input-block"
          type="text"
          value={sourceRpc}
          onChange={(e) => setSourceRpc(e.target.value)}
        />
      </div>

      <hr />

      {/* DatePicker セクション */}
      {showDatePicker && (
        <div>
          <div>
            <label>Etherscan API Key</label>
            <input
              className="form-control input-block"
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </div>
          <div>
            <label>Datetime</label>
            <DatePicker
              selected={sourceDatetime}
              onChange={handleDateChange}
              inline
            />
            <input
              type="time"
              step="1"
              className="form-control input-block"
              value={timeValue}
              onChange={handleTimeChange}
            />
          </div>
          <button className="btn" type="button" onClick={handleSetBlockNumber}>
            Set Block from Datetime
          </button>
        </div>
      )}

      <hr />

      {/* クエリ セクション */}
      <div>
        <label>Block Number</label>
        <input
          className="form-control input-block"
          type="text"
          value={blockNumber}
          onChange={(e) => setBlockNumber(e.target.value)}
        />
      </div>
      <div>
        <label>Account Address</label>
        <input
          className="form-control input-block"
          type="text"
          value={targetAddress}
          onChange={(e) => setTargetAddress(e.target.value)}
        />
      </div>
      <div>
        <label>
          ERC20 Token Address
          <button
            type="button"
            className="btn btn-sm ml-2"
            onClick={() => setIsMultiTokenMode((prev) => !prev)}
          >
            {isMultiTokenMode ? "シングル" : "マルチ"}
          </button>
        </label>
        {isMultiTokenMode ? (
          <textarea
            className="form-control input-block"
            rows={4}
            placeholder={"0xABCD...\n0x1234..."}
            value={targetTokenAddress}
            onChange={(e) => setTargetTokenAddress(e.target.value)}
          />
        ) : (
          <input
            className="form-control input-block"
            type="text"
            value={targetTokenAddress}
            onChange={(e) => setTargetTokenAddress(e.target.value)}
          />
        )}
      </div>

      <hr />

      {/* 実行 */}
      <button className="btn" type="button" onClick={getBalance}>
        Get Balance
      </button>
      <div>
        {output.map((outputOne, index) => (
          <pre key={index}>
            <code>{outputOne}</code>
          </pre>
        ))}
      </div>
    </div>
  );
}
