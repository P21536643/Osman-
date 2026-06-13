"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ClipboardList, ExternalLink, ArrowUpRight, RefreshCw } from "lucide-react"
import type { Transaction } from "@/types/pi-network"

interface TransactionHistoryCardProps {
  transactions: Transaction[]
  onClear: () => void
  chainId?: string | null
}

export function TransactionHistoryCard({ transactions, onClear, chainId }: TransactionHistoryCardProps) {
  const formatNumber = (num: number) =>
    num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    })

  const formatTime = (date: Date) =>
    date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })

  const getExplorerUrl = (txHash: string) => {
    const explorers: Record<string, string> = {
      "0x1": "https://etherscan.io",
      "0xaa36a7": "https://sepolia.etherscan.io",
      "0x5": "https://goerli.etherscan.io",
    }
    const baseUrl = chainId ? explorers[chainId] || "https://etherscan.io" : "https://etherscan.io"
    return `${baseUrl}/tx/${txHash}`
  }

  const shortenHash = (hash: string) => `${hash.substring(0, 8)}...${hash.substring(hash.length - 6)}`

  const getTransactionDescription = (tx: Transaction) => {
    if (tx.type === "swap") {
      return `Swapped ${formatNumber(tx.fromAmount!)} ${tx.from?.toUpperCase()} → ${formatNumber(tx.toAmount!)} ${tx.to?.toUpperCase()}`
    } else {
      return `Sent ${formatNumber(tx.amount!)} ${tx.token?.toUpperCase()}`
    }
  }

  return (
    <Card className="border-slate-800 bg-slate-900/80 shadow-xl backdrop-blur-sm">
      <CardHeader className="border-b border-slate-800">
        <CardTitle className="flex items-center gap-3 text-slate-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-slate-900">
            <ClipboardList className="h-5 w-5" />
          </div>
          Transaction History
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg bg-slate-800/50 p-8 text-center">
              <RefreshCw className="mb-3 h-8 w-8 text-slate-600" />
              <p className="text-sm text-slate-500">No transactions yet</p>
              <p className="mt-1 text-xs text-slate-600">Send tokens to see your transaction history</p>
            </div>
          ) : (
            transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-lg bg-slate-800/50 p-3 transition-colors hover:bg-slate-800"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20">
                    <ArrowUpRight className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-200">{getTransactionDescription(tx)}</p>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{formatTime(tx.timestamp)}</span>
                      {tx.recipient && (
                        <>
                          <span>•</span>
                          <span>
                            To: {tx.recipient.substring(0, 6)}...{tx.recipient.substring(tx.recipient.length - 4)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <a
                  href={getExplorerUrl(tx.txHash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 rounded-lg bg-slate-700/50 px-2 py-1 text-xs font-mono text-amber-400 transition-colors hover:bg-slate-700 hover:text-amber-300"
                >
                  {shortenHash(tx.txHash)}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ))
          )}
        </div>

        <Button
          onClick={onClear}
          variant="outline"
          disabled={transactions.length === 0}
          className="mt-4 w-full border-slate-700 bg-transparent text-slate-400 hover:bg-slate-800 hover:text-slate-200"
        >
          Clear History
        </Button>
      </CardContent>
    </Card>
  )
}
