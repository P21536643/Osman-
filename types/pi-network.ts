export interface UserBalances {
  eth: number
  pi: number
  usdt: number
}

export interface Transaction {
  id: string
  type: "swap" | "send"
  from?: string
  to?: string
  fromAmount?: number
  toAmount?: number
  token?: string
  amount?: number
  recipient?: string
  txHash: string
  timestamp: Date
}
