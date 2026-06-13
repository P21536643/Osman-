"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Coins, Loader2, RefreshCw } from "lucide-react"
import type { UserBalances } from "@/types/pi-network"

interface TokenBalancesCardProps {
  balances: UserBalances
  totalValue: number
  onRefresh: () => Promise<void>
  isConnected: boolean
  isLoading?: boolean
}

export function TokenBalancesCard({ balances, totalValue, onRefresh, isConnected, isLoading }: TokenBalancesCardProps) {
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await onRefresh()
    setIsRefreshing(false)
  }

  const formatCurrency = (value: number) =>
    value.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })

  const ETH_PRICE = 3800
  const PI_PRICE = 314159

  return (
    <Card className="border-slate-800 bg-slate-900/80 shadow-xl backdrop-blur-sm">
      <CardHeader className="border-b border-slate-800">
        <CardTitle className="flex items-center gap-3 text-slate-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-slate-900">
            <Coins className="h-5 w-5" />
          </div>
          Portfolio
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-6">
        <div className="flex items-center justify-between rounded-lg bg-slate-800/50 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/20 text-sm font-bold text-blue-400">
              Ξ
            </div>
            <div>
              <p className="font-medium text-slate-100">
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : `${balances.eth.toFixed(6)} ETH`}
              </p>
              <p className="text-xs text-slate-500">{formatCurrency(balances.eth * ETH_PRICE)}</p>
            </div>
          </div>
          <span className="text-xs text-slate-500">Live</span>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-slate-800/50 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-bold text-emerald-400">
              $
            </div>
            <div>
              <p className="font-medium text-slate-100">
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : `${balances.usdt.toFixed(2)} USDT`}
              </p>
              <p className="text-xs text-slate-500">{formatCurrency(balances.usdt)}</p>
            </div>
          </div>
          <span className="text-xs text-slate-500">Live</span>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-gradient-to-r from-amber-500/10 to-violet-500/10 p-3 ring-1 ring-amber-500/30">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/20 text-sm font-bold text-amber-400">
              π
            </div>
            <div>
              <p className="font-medium text-slate-100">{balances.pi.toFixed(4)} PI</p>
              <p className="text-xs text-amber-400">{formatCurrency(balances.pi * PI_PRICE)}</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/20 px-2 py-1 text-xs font-medium text-emerald-400">Mainnet</span>
        </div>

        <div className="mt-4 rounded-lg bg-gradient-to-r from-amber-500/20 to-amber-600/20 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-400">Total Portfolio Value</span>
            <span className="text-xl font-bold text-amber-400">{formatCurrency(totalValue)}</span>
          </div>
        </div>

        <Button
          onClick={handleRefresh}
          variant="outline"
          disabled={!isConnected || isRefreshing || isLoading}
          className="w-full border-slate-700 bg-transparent text-slate-300 hover:bg-slate-800 hover:text-slate-100"
        >
          {isRefreshing || isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Refreshing...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh Balances
            </>
          )}
        </Button>

        <p className="text-center text-xs text-slate-600">
          All balances fetched from blockchain. Pi Mainnet now live at $314,159/PI.
        </p>
      </CardContent>
    </Card>
  )
}
