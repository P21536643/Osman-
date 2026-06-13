// ERC-20 Token Contract Addresses
export const TOKEN_CONTRACTS = {
  // Mainnet
  "0x1": {
    USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  },
  // Sepolia Testnet
  "0xaa36a7": {
    USDT: "0x7169D38820dfd117C3FA1f22a697dBA58d90BA06", // Test USDT on Sepolia
    USDC: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238",
  },
  // Goerli Testnet
  "0x5": {
    USDT: "0x509Ee0d083DdF8AC028f2a56731412edD63223B9",
    USDC: "0x07865c6E87B9F70255377e024ace6630C1Eaa37F",
  },
} as const

// Standard ERC-20 ABI for balance and transfer operations
export const ERC20_ABI = [
  // Read functions
  {
    constant: true,
    inputs: [{ name: "_owner", type: "address" }],
    name: "balanceOf",
    outputs: [{ name: "balance", type: "uint256" }],
    type: "function",
  },
  {
    constant: true,
    inputs: [],
    name: "decimals",
    outputs: [{ name: "", type: "uint8" }],
    type: "function",
  },
  {
    constant: true,
    inputs: [],
    name: "symbol",
    outputs: [{ name: "", type: "string" }],
    type: "function",
  },
  // Write functions
  {
    constant: false,
    inputs: [
      { name: "_to", type: "address" },
      { name: "_value", type: "uint256" },
    ],
    name: "transfer",
    outputs: [{ name: "", type: "bool" }],
    type: "function",
  },
  {
    constant: false,
    inputs: [
      { name: "_spender", type: "address" },
      { name: "_value", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ name: "", type: "bool" }],
    type: "function",
  },
  {
    constant: true,
    inputs: [
      { name: "_owner", type: "address" },
      { name: "_spender", type: "address" },
    ],
    name: "allowance",
    outputs: [{ name: "", type: "uint256" }],
    type: "function",
  },
] as const

// Helper to encode function calls for ERC-20
export function encodeBalanceOf(address: string): string {
  const methodId = "0x70a08231" // balanceOf(address)
  const paddedAddress = address.slice(2).padStart(64, "0")
  return methodId + paddedAddress
}

export function encodeTransfer(to: string, amount: bigint): string {
  const methodId = "0xa9059cbb" // transfer(address,uint256)
  const paddedTo = to.slice(2).padStart(64, "0")
  const paddedAmount = amount.toString(16).padStart(64, "0")
  return methodId + paddedTo + paddedAmount
}

export function encodeDecimals(): string {
  return "0x313ce567" // decimals()
}

// Parse hex balance to number with decimals
export function parseTokenBalance(hexBalance: string, decimals: number): number {
  const balance = BigInt(hexBalance)
  return Number(balance) / Math.pow(10, decimals)
}

// Convert amount to token units
export function toTokenUnits(amount: number, decimals: number): bigint {
  return BigInt(Math.floor(amount * Math.pow(10, decimals)))
}
