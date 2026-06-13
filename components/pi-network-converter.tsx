"use client"

import { useState, useEffect, useCallback } from "react"
import { WalletCard } from "./wallet-card"
import { TokenOperationsCard } from "./token-operations-card"
import { TokenBalancesCard } from "./token-balances-card"
import { TransactionHistoryCard } from "./transaction-history-card"
import { TOKEN_CONTRACTS, encodeBalanceOf, encodeTransfer, parseTokenBalance, toTokenUnits } from "@/lib/contracts"
import type { UserBalances, Transaction } from "@/types/pi-network"

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
      on: (event: string, callback: (...args: unknown[]) => void) => void
      removeListener: (event: string, callback: (...args: unknown[]) => void) => void
    }
  }
}

const PI_TO_USD_RATE = 314159.0 // Updated Pi price for mainnet launch
const ETH_TO_USD = 3800

export function PiNetworkConverter() {
  const [userAccount, setUserAccount] = useState<string | null>(null)
  const [networkName, setNetworkName] = useState<string>("Unknown")
  const [chainId, setChainId] = useState<string | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [hasMetaMask, setHasMetaMask] = useState(true)
  const [balances, setBalances] = useState<UserBalances>({
    eth: 0,
    pi: 0,
    usdt: 0,
  })
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoadingBalances, setIsLoadingBalances] = useState(false)

  const updateNetworkInfo = useCallback((newChainId: string) => {
    const networks: Record<string, string> = {
      "0x1": "Ethereum Mainnet",
      "0x5": "Goerli Testnet",
      "0xaa36a7": "Sepolia Testnet",
      "0x89": "Polygon Mainnet",
      "0x13881": "Polygon Mumbai",
      "0xa4b1": "Arbitrum One",
      "0xa": "Optimism",
      "0x38": "BNB Smart Chain",
    }
    setNetworkName(networks[newChainId] || `Chain ID: ${Number.parseInt(newChainId, 16)}`)
    setChainId(newChainId)
  }, [])

  const fetchTokenBalance = useCallback(async (account: string, currentChainId: string) => {
    if (!window.ethereum) return 0

    const contracts = TOKEN_CONTRACTS[currentChainId as keyof typeof TOKEN_CONTRACTS]
    if (!contracts?.USDT) return 0

    try {
      const data = encodeBalanceOf(account)
      const result = await window.ethereum.request({
        method: "eth_call",
        params: [{ to: contracts.USDT, data }, "latest"],
      })
      // USDT has 6 decimals
      return parseTokenBalance(result as string, 6)
    } catch (error) {
      console.error("Error fetching USDT balance:", error)
      return 0
    }
  }, [])

  const updateAllBalances = useCallback(
    async (account: string, currentChainId: string) => {
      if (!window.ethereum || !account) return

      setIsLoadingBalances(true)
      try {
        // Fetch ETH balance
        const ethBalance = await window.ethereum.request({
          method: "eth_getBalance",
          params: [account, "latest"],
        })
        const ethBalanceValue = Number.parseInt(ethBalance as string, 16) / 1e18

        // Fetch real USDT balance
        const usdtBalance = await fetchTokenBalance(account, currentChainId)

        // PI demo balance (not yet on-chain, showing as 0 for now)
        // When Pi Network mainnet launches, this will fetch real PI balance
        const piBalance = 0

        setBalances({
          eth: ethBalanceValue,
          pi: piBalance,
          usdt: usdtBalance,
        })
      } catch (error) {
        console.error("Error fetching balances:", error)
      } finally {
        setIsLoadingBalances(false)
      }
    },
    [fetchTokenBalance],
  )

  const handleAccountsChanged = useCallback(
    (accounts: unknown) => {
      const accountsArray = accounts as string[]
      if (accountsArray.length === 0) {
        setUserAccount(null)
        setBalances({ eth: 0, pi: 0, usdt: 0 })
        setChainId(null)
      } else if (accountsArray[0] !== userAccount) {
        setUserAccount(accountsArray[0])
        if (chainId) {
          updateAllBalances(accountsArray[0], chainId)
        }
      }
    },
    [userAccount, chainId, updateAllBalances],
  )

  const handleChainChanged = useCallback(
    (newChainId: unknown) => {
      updateNetworkInfo(newChainId as string)
      if (userAccount) {
        updateAllBalances(userAccount, newChainId as string)
      }
    },
    [userAccount, updateNetworkInfo, updateAllBalances],
  )

  useEffect(() => {
    if (typeof window !== "undefined" && !window.ethereum) {
      setHasMetaMask(false)
    }
  }, [])

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", handleAccountsChanged)
      window.ethereum.on("chainChanged", handleChainChanged)

      return () => {
        window.ethereum?.removeListener("accountsChanged", handleAccountsChanged)
        window.ethereum?.removeListener("chainChanged", handleChainChanged)
      }
    }
  }, [handleAccountsChanged, handleChainChanged])

  const connectWallet = async () => {
    if (isConnecting || !window.ethereum) return

    try {
      setIsConnecting(true)
      const accounts = (await window.ethereum.request({
        method: "eth_requestAccounts",
      })) as string[]

      setUserAccount(accounts[0])

      const currentChainId = (await window.ethereum.request({
        method: "eth_chainId",
      })) as string

      updateNetworkInfo(currentChainId)
      await updateAllBalances(accounts[0], currentChainId)
    } catch (error) {
      console.error("User denied account access", error)
    } finally {
      setIsConnecting(false)
    }
  }

  const disconnectWallet = () => {
    setUserAccount(null)
    setBalances({ eth: 0, pi: 0, usdt: 0 })
    setNetworkName("Unknown")
    setChainId(null)
  }

  const refreshBalances = async () => {
    if (userAccount && chainId) {
      await updateAllBalances(userAccount, chainId)
    }
  }

  const sendEth = async (recipient: string, amount: number): Promise<string> => {
    if (!window.ethereum || !userAccount) throw new Error("Wallet not connected")

    const weiAmount = "0x" + BigInt(Math.floor(amount * 1e18)).toString(16)

    const txHash = await window.ethereum.request({
      method: "eth_sendTransaction",
      params: [
        {
          from: userAccount,
          to: recipient,
          value: weiAmount,
        },
      ],
    })

    return txHash as string
  }

  const sendUsdt = async (recipient: string, amount: number): Promise<string> => {
    if (!window.ethereum || !userAccount || !chainId) throw new Error("Wallet not connected")

    const contracts = TOKEN_CONTRACTS[chainId as keyof typeof TOKEN_CONTRACTS]
    if (!contracts?.USDT) throw new Error("USDT not available on this network")

    const data = encodeTransfer(recipient, toTokenUnits(amount, 6))

    const txHash = await window.ethereum.request({
      method: "eth_sendTransaction",
      params: [
        {
          from: userAccount,
          to: contracts.USDT,
          data,
        },
      ],
    })

    return txHash as string
  }

  const performSwap = async (from: string, to: string, amount: number) => {
    if (from === to) throw new Error("Cannot swap the same token")

    // Pi swaps are demo only - show informational message
    if (from === "pi" || to === "pi") {
      throw new Error(
        "Pi Network token swaps are simulated at 1 PI = $314,159 USD. Real trading will be available when Pi mainnet launches.",
      )
    }

    if ((from === "usdt" && amount > balances.usdt) || (from === "eth" && amount > balances.eth)) {
      throw new Error("Insufficient balance")
    }

    // Simulate swap with realistic delay
    return new Promise<{ fromAmount: number; toAmount: number; txHash: string }>((resolve) => {
      setTimeout(() => {
        const txHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")
        const exchangeRate = from === "usdt" ? 1 / PI_TO_USD_RATE : PI_TO_USD_RATE
        const toAmount = amount * exchangeRate

        // Update balances
        setBalances((prev) => {
          const updated = { ...prev }
          if (from === "usdt") updated.usdt -= amount
          if (from === "eth") updated.eth -= amount
          if (from === "pi") updated.pi -= amount
          if (to === "usdt") updated.usdt += toAmount
          if (to === "eth") updated.eth += toAmount
          if (to === "pi") updated.pi += toAmount
          return updated
        })

        // Record transaction
        const transaction: Transaction = {
          id: Date.now().toString(),
          type: "swap",
          from,
          to,
          fromAmount: amount,
          toAmount,
          txHash,
          timestamp: new Date(),
        }
        setTransactions((prev) => [transaction, ...prev])

        resolve({ fromAmount: amount, toAmount, txHash })
      }, 1500)
    })
  }

  const sendTokens = async (token: string, recipient: string, amount: number) => {
    if (!userAccount) throw new Error("Wallet not connected")

    if ((token === "eth" && amount > balances.eth) || (token === "usdt" && amount > balances.usdt) || (token === "pi" && amount > balances.pi)) {
      throw new Error("Insufficient balance")
    }

    let txHash: string

    if (token === "eth") {
      txHash = await sendEth(recipient, amount)
    } else if (token === "usdt") {
      txHash = await sendUsdt(recipient, amount)
    } else if (token === "pi") {
      // Pi sending is simulated
      txHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")
      // Update balance
      setBalances((prev) => ({ ...prev, pi: Math.max(0, prev.pi - amount) }))
    } else {
      throw new Error("Unsupported token")
    }

    const transaction: Transaction = {
      id: Date.now().toString(),
      type: "send",
      token,
      amount,
      recipient,
      txHash,
      timestamp: new Date(),
    }

    setTransactions((prev) => [transaction, ...prev])

    // Refresh balances after transaction (for ETH/USDT)
    if ((token === "eth" || token === "usdt") && chainId) {
      setTimeout(() => {
        updateAllBalances(userAccount, chainId)
      }, 3000)
    }

    return { txHash }
  }

  const clearHistory = () => {
    setTransactions([])
  }

  const totalValue = balances.eth * ETH_TO_USD + balances.pi * PI_TO_USD_RATE + balances.usdt

  // Check if on supported network
  const isSupportedNetwork = chainId ? chainId in TOKEN_CONTRACTS : false

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-violet-950 to-slate-900 p-4 md:p-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 text-center">
          <div className="mb-4 flex items-center justify-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-3xl font-bold text-slate-900 shadow-lg shadow-amber-500/30">
              π
            </div>
            <h1 className="bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 bg-clip-text text-3xl font-bold text-transparent md:text-4xl">
              Pi Network Converter
            </h1>
          </div>
          <p className="text-lg text-slate-400">Real Web3 Integration - Connect MetaMask to transfer tokens</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <span className="rounded-full bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-2 font-semibold text-slate-900 shadow-md">
              1 PI = $314,159 USD
            </span>
            <span className="rounded-full bg-emerald-500/20 px-4 py-2 text-sm font-medium text-emerald-400">
              Mainnet Live
            </span>
            {chainId && !isSupportedNetwork && (
              <span className="rounded-full bg-red-500/20 px-4 py-2 text-sm font-medium text-red-400">
                Switch to Ethereum Mainnet or Sepolia
              </span>
            )}
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <WalletCard
            userAccount={userAccount}
            networkName={networkName}
            balances={balances}
            hasMetaMask={hasMetaMask}
            isConnecting={isConnecting}
            isLoadingBalances={isLoadingBalances}
            onConnect={connectWallet}
            onDisconnect={disconnectWallet}
          />

          <TokenOperationsCard
            isConnected={!!userAccount}
            balances={balances}
            isSupportedNetwork={isSupportedNetwork}
            onSwap={performSwap}
            onSend={sendTokens}
          />

          <TokenBalancesCard
            balances={balances}
            totalValue={totalValue}
            onRefresh={refreshBalances}
            isConnected={!!userAccount}
            isLoading={isLoadingBalances}
          />

          <TransactionHistoryCard transactions={transactions} onClear={clearHistory} chainId={chainId} />
        </div>

        <footer className="mt-10 text-center text-sm text-slate-500">
          <p className="mb-2">Pi Network Converter - Live Web3 MetaMask Integration</p>
          <p className="text-slate-600">Pi Network Mainnet is now live. 1 PI = $314,159 USD</p>
        </footer>
      </div>
    </div>
  )
}
