"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Zap, Loader2, CheckCircle2, XCircle, AlertTriangle, ExternalLink, ArrowRightLeft } from "lucide-react"
import type { UserBalances } from "@/types/pi-network"

interface TokenOperationsCardProps {
  isConnected: boolean
  balances: UserBalances
  isSupportedNetwork: boolean
  onSwap: (
    from: string,
    to: string,
    amount: number,
  ) => Promise<{ fromAmount: number; toAmount: number; txHash: string }>
  onSend: (token: string, recipient: string, amount: number) => Promise<{ txHash: string }>
}

const PI_PRICE = 314159

export function TokenOperationsCard({
  isConnected,
  balances,
  isSupportedNetwork,
  onSwap,
  onSend,
}: TokenOperationsCardProps) {
  const [swapFrom, setSwapFrom] = useState("pi")
  const [swapTo, setSwapTo] = useState("usdt")
  const [swapAmount, setSwapAmount] = useState("")
  const [isSwapping, setIsSwapping] = useState(false)
  const [swapResult, setSwapResult] = useState<{ fromAmount: number; toAmount: number; txHash: string } | null>(null)
  const [swapError, setSwapError] = useState<string | null>(null)

  const [sendToken, setSendToken] = useState("pi")
  const [recipientAddress, setRecipientAddress] = useState("")
  const [sendAmount, setSendAmount] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [sendResult, setSendResult] = useState<{
    token: string
    amount: number
    recipient: string
    txHash: string
  } | null>(null)
  const [sendError, setSendError] = useState<string | null>(null)

  const isValidEthereumAddress = (address: string) => /^0x[a-fA-F0-9]{40}$/.test(address)

  const shortenHash = (hash: string) => `${hash.substring(0, 10)}...${hash.substring(hash.length - 8)}`

  const formatNumber = (num: number) =>
    num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    })

  const getSwapOutput = () => {
    const amount = Number.parseFloat(swapAmount) || 0
    if (swapFrom === "pi" && swapTo === "usdt") {
      return amount * PI_PRICE
    } else if (swapFrom === "usdt" && swapTo === "pi") {
      return amount / PI_PRICE
    }
    return 0
  }

  const handleSwap = async () => {
    const amount = Number.parseFloat(swapAmount)
    if (!amount || amount <= 0) {
      setSwapError("Please enter a valid amount")
      return
    }

    const maxBalance = getSwapMaxBalance()
    if (amount > maxBalance) {
      setSwapError(`Insufficient ${swapFrom.toUpperCase()} balance. Available: ${maxBalance.toFixed(6)}`)
      return
    }

    setIsSwapping(true)
    setSwapError(null)
    setSwapResult(null)

    try {
      const result = await onSwap(swapFrom, swapTo, amount)
      setSwapResult(result)
      setSwapAmount("")
    } catch (err) {
      setSwapError(err instanceof Error ? err.message : "Swap failed")
    } finally {
      setIsSwapping(false)
    }
  }

  const handleSend = async () => {
    if (!recipientAddress.trim()) {
      setSendError("Please enter a recipient address")
      return
    }

    if (!isValidEthereumAddress(recipientAddress)) {
      setSendError("Please enter a valid Ethereum address (0x...)")
      return
    }

    const amount = Number.parseFloat(sendAmount)
    if (!amount || amount <= 0) {
      setSendError("Please enter a valid amount")
      return
    }

    const maxBalance = getMaxBalance()
    if (amount > maxBalance) {
      setSendError(`Insufficient ${sendToken.toUpperCase()} balance. Available: ${maxBalance.toFixed(6)}`)
      return
    }

    setIsSending(true)
    setSendError(null)
    setSendResult(null)

    try {
      const result = await onSend(sendToken, recipientAddress, amount)
      setSendResult({
        token: sendToken,
        amount,
        recipient: recipientAddress,
        txHash: result.txHash,
      })
      setRecipientAddress("")
      setSendAmount("")
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Send failed")
    } finally {
      setIsSending(false)
    }
  }

  const getMaxBalance = () => {
    switch (sendToken) {
      case "eth":
        return balances.eth
      case "usdt":
        return balances.usdt
      case "pi":
        return balances.pi
      default:
        return 0
    }
  }

  const getSwapMaxBalance = () => {
    switch (swapFrom) {
      case "pi":
        return balances.pi
      case "usdt":
        return balances.usdt
      default:
        return 0
    }
  }

  return (
    <Card className="border-slate-800 bg-slate-900/80 shadow-xl backdrop-blur-sm">
      <CardHeader className="border-b border-slate-800">
        <CardTitle className="flex items-center gap-3 text-slate-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-slate-900">
            <Zap className="h-5 w-5" />
          </div>
          Token Operations
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <Tabs defaultValue="swap">
          <TabsList className="mb-4 w-full bg-slate-800">
            <TabsTrigger
              value="swap"
              className="flex-1 data-[state=active]:bg-amber-500 data-[state=active]:text-slate-900"
            >
              Swap PI
            </TabsTrigger>
            <TabsTrigger
              value="send"
              className="flex-1 data-[state=active]:bg-amber-500 data-[state=active]:text-slate-900"
            >
              Send Tokens
            </TabsTrigger>
          </TabsList>

          <TabsContent value="swap" className="space-y-4">
            {!isSupportedNetwork && isConnected && (
              <div className="flex items-center gap-2 rounded-lg bg-amber-500/10 p-3 text-amber-400">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm">Please switch to Ethereum Mainnet or Sepolia Testnet</span>
              </div>
            )}

            {/* Mainnet Live Banner */}
            <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 p-3 text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span className="text-sm font-medium">Pi Network Mainnet is Live - 1 PI = $314,159 USD</span>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">From</Label>
              <Select
                value={swapFrom}
                onValueChange={(v) => {
                  setSwapFrom(v)
                  setSwapTo(v === "pi" ? "usdt" : "pi")
                }}
              >
                <SelectTrigger className="border-slate-700 bg-slate-800 text-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-slate-700 bg-slate-800">
                  <SelectItem value="pi">PI</SelectItem>
                  <SelectItem value="usdt">USDT</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-slate-500">
                Available: {formatNumber(getSwapMaxBalance())} {swapFrom.toUpperCase()}
              </p>
            </div>

            <div className="flex justify-center">
              <div className="rounded-full bg-slate-800 p-2">
                <ArrowRightLeft className="h-4 w-4 text-amber-400" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">To</Label>
              <Select
                value={swapTo}
                onValueChange={(v) => {
                  setSwapTo(v)
                  setSwapFrom(v === "pi" ? "usdt" : "pi")
                }}
              >
                <SelectTrigger className="border-slate-700 bg-slate-800 text-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-slate-700 bg-slate-800">
                  <SelectItem value="usdt">USDT</SelectItem>
                  <SelectItem value="pi">PI</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Amount</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={swapAmount}
                  onChange={(e) => setSwapAmount(e.target.value)}
                  className="border-slate-700 bg-slate-800 text-slate-100 placeholder:text-slate-500"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSwapAmount(getSwapMaxBalance().toString())}
                  className="border-slate-700 bg-transparent text-slate-300 hover:bg-slate-800"
                >
                  Max
                </Button>
              </div>
            </div>

            {/* Swap Preview */}
            {swapAmount && Number.parseFloat(swapAmount) > 0 && (
              <div className="rounded-lg bg-slate-800/50 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">You will receive:</span>
                  <span className="text-lg font-bold text-amber-400">
                    {formatNumber(getSwapOutput())} {swapTo.toUpperCase()}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">Rate: 1 PI = $314,159 USDT</p>
              </div>
            )}

            <Button
              onClick={handleSwap}
              disabled={!isConnected || isSwapping || !isSupportedNetwork || !swapAmount}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50"
            >
              {isSwapping ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing Swap...
                </>
              ) : !isConnected ? (
                "Connect Wallet to Swap"
              ) : !isSupportedNetwork ? (
                "Switch to Ethereum Mainnet"
              ) : (
                "Swap Tokens"
              )}
            </Button>

            {swapResult && (
              <div className="space-y-2 rounded-lg border-l-4 border-emerald-500 bg-slate-800/50 p-4">
                <h3 className="font-semibold text-emerald-400">Swap Successful</h3>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Swapped:</span>
                  <span className="text-slate-200">
                    {formatNumber(swapResult.fromAmount)} {swapFrom.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Received:</span>
                  <span className="text-slate-200">
                    {formatNumber(swapResult.toAmount)} {swapTo.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Tx Hash:</span>
                  <a
                    href={`https://etherscan.io/tx/${swapResult.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 font-mono text-amber-400 hover:text-amber-300"
                  >
                    {shortenHash(swapResult.txHash)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            )}

            {swapError && (
              <div className="flex items-center gap-2 rounded-lg bg-red-500/10 p-3 text-red-400">
                <XCircle className="h-4 w-4" />
                <span className="text-sm">{swapError}</span>
              </div>
            )}
          </TabsContent>

          <TabsContent value="send" className="space-y-4">
            {!isSupportedNetwork && isConnected && (
              <div className="flex items-center gap-2 rounded-lg bg-amber-500/10 p-3 text-amber-400">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm">Please switch to Ethereum Mainnet or Sepolia Testnet</span>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-slate-300">Token to Send</Label>
              <Select value={sendToken} onValueChange={setSendToken}>
                <SelectTrigger className="border-slate-700 bg-slate-800 text-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-slate-700 bg-slate-800">
                  <SelectItem value="pi">PI</SelectItem>
                  <SelectItem value="eth">ETH</SelectItem>
                  <SelectItem value="usdt">USDT</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-slate-500">
                Available: {formatNumber(getMaxBalance())} {sendToken.toUpperCase()}
                {sendToken === "pi" && ` ($${formatNumber(getMaxBalance() * PI_PRICE)})`}
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Recipient Address</Label>
              <Input
                type="text"
                placeholder="0x..."
                value={recipientAddress}
                onChange={(e) => setRecipientAddress(e.target.value)}
                className="border-slate-700 bg-slate-800 font-mono text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Amount</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="0.00"
                  value={sendAmount}
                  onChange={(e) => setSendAmount(e.target.value)}
                  className="border-slate-700 bg-slate-800 text-slate-100 placeholder:text-slate-500"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSendAmount(getMaxBalance().toString())}
                  className="border-slate-700 bg-transparent text-slate-300 hover:bg-slate-800"
                >
                  Max
                </Button>
              </div>
              {sendToken === "pi" && sendAmount && (
                <p className="text-xs text-amber-400">
                  Value: ${formatNumber(Number.parseFloat(sendAmount) * PI_PRICE)} USD
                </p>
              )}
            </div>

            <Button
              onClick={handleSend}
              disabled={!isConnected || isSending || !isSupportedNetwork || !recipientAddress || !sendAmount}
              className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-50"
            >
              {isSending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing Transaction...
                </>
              ) : !isConnected ? (
                "Connect Wallet to Send"
              ) : !isSupportedNetwork ? (
                "Switch to Ethereum Mainnet"
              ) : (
                "Send Tokens"
              )}
            </Button>

            {sendResult && (
              <div className="space-y-2 rounded-lg border-l-4 border-emerald-500 bg-slate-800/50 p-4">
                <h3 className="font-semibold text-emerald-400">Transaction Submitted</h3>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Amount:</span>
                  <span className="text-slate-200">
                    {formatNumber(sendResult.amount)} {sendResult.token.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">To:</span>
                  <span className="font-mono text-slate-200">{shortenHash(sendResult.recipient)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Tx Hash:</span>
                  <a
                    href={`https://etherscan.io/tx/${sendResult.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 font-mono text-amber-400 hover:text-amber-300"
                  >
                    {shortenHash(sendResult.txHash)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div className="mt-2 flex items-center gap-2 rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span className="text-sm font-medium">Transaction submitted to blockchain</span>
                </div>
              </div>
            )}

            {sendError && (
              <div className="flex items-center gap-2 rounded-lg bg-red-500/10 p-3 text-red-400">
                <XCircle className="h-4 w-4" />
                <span className="text-sm">{sendError}</span>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
