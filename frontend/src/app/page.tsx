"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { JobList } from "@/components/JobList";
import { NewJobForm } from "@/components/NewJobForm";

export default function Home() {
  const { isConnected } = useAccount();

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "2rem 1rem" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Confidential Freelance Payments</h1>
        <ConnectButton />
      </header>

      {isConnected ? (
        <>
          <NewJobForm />
          <JobList />
        </>
      ) : (
        <p>Connect a wallet on Avalanche Fuji to post or manage jobs.</p>
      )}
    </main>
  );
}
