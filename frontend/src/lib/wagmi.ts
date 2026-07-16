import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { avalancheFuji } from "wagmi/chains";

export const wagmiConfig = getDefaultConfig({
  appName: "Confidential Freelance Payments",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "REPLACE_WITH_WALLETCONNECT_ID",
  chains: [avalancheFuji],
  ssr: true,
});

export const ESCROW_ADDRESS = process.env.NEXT_PUBLIC_ESCROW_ADDRESS as `0x${string}`;
export const EERC_TOKEN_ADDRESS = process.env.NEXT_PUBLIC_EERC_TOKEN_ADDRESS as `0x${string}`;
