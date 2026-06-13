"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Wallet, Loader2, ExternalLink } from "lucide-react"
import type { UserBalances } from "@/types/pi-network"

interface WalletCardProps {
  userAccount: string | null
  networkName: string
  balances: UserBalances
  hasMetaMask: boolean
  isConnecting: boolean
  isLoadingBalances?: boolean
  onConnect: () => void
  onDisconnect: () => void
}

export function WalletCard({
  userAccount,
  networkName,
  balances,
  hasMetaMask,
  isConnecting,
  isLoadingBalances,
  onConnect,
  onDisconnect,
}: WalletCardProps) {
  const shortenAddress = (address: string) => `${address.substring(0, 6)}...${address.substring(address.length - 4)}`

  return (
    <Card className="border-slate-800 bg-slate-900/80 shadow-xl backdrop-blur-sm">
      <CardHeader className="border-b border-slate-800">
        <CardTitle className="flex items-center gap-3 text-slate-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-slate-900">
            <Wallet className="h-5 w-5" />
          </div>
          Web3 Wallet
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        {!hasMetaMask ? (
          <div className="space-y-4">
            <div className="rounded-lg bg-amber-500/10 p-4 text-center text-amber-400">
              MetaMask not detected. Please install MetaMask to use this app.
            </div>
            <Button
              asChild
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 hover:from-amber-400 hover:to-amber-500"
            >
              <a href="https://metamask.io/download/" target="_blank" rel="noopener noreferrer">
                Install MetaMask
                <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>
        ) : !userAccount ? (
          <div className="space-y-4">
            <p className="text-center text-sm text-slate-400">
              Connect your MetaMask wallet to view balances and send tokens
            </p>
            <Button
              onClick={onConnect}
              disabled={isConnecting}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 hover:from-amber-400 hover:to-amber-500"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connecting...
                </>
              ) : (
                "Connect MetaMask"
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg bg-amber-500/10 p-3 text-sm">
              <span className="text-slate-400">Network:</span>
              <span className="font-medium text-amber-400">{networkName}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-800/50 p-3 text-sm">
              <span className="text-slate-400">Wallet:</span>
              <a
                href={`https://etherscan.io/address/${userAccount}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 font-mono text-amber-400 hover:text-amber-300"
              >
                {shortenAddress(userAccount)}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-800/50 p-3 text-sm">
              <span className="text-slate-400">ETH Balance:</span>
              <span className="font-semibold text-slate-100">
                {isLoadingBalances ? <Loader2 className="h-4 w-4 animate-spin" /> : `${balances.eth.toFixed(6)} ETH`}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-800/50 p-3 text-sm">
              <span className="text-slate-400">USDT Balance:</span>
              <span className="font-semibold text-slate-100">
                {isLoadingBalances ? <Loader2 className="h-4 w-4 animate-spin" /> : `${balances.usdt.toFixed(2)} USDT`}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-violet-500/10 p-3 text-sm">
              <span className="text-slate-400">PI Balance:</span>
              <span className="font-semibold text-violet-400">
                {isLoadingBalances ? <Loader2 className="h-4 w-4 animate-spin" /> : `${balances.pi.toFixed(4)} PI`}
                <span className="ml-2 text-xs text-slate-500">(Mainnet coming)</span>
              </span>
            </div>
            <Button
              onClick={onDisconnect}
              variant="outline"
              className="w-full border-slate-700 bg-transparent text-slate-300 hover:bg-slate-800 hover:text-slate-100"
            >
              Disconnect
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
