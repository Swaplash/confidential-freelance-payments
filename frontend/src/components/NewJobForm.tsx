"use client";

import { useState } from "react";

// Posts job metadata to the backend AND calls escrow.createJob on-chain.
// On-chain call wiring: use wagmi's useWriteContract with FreelanceEscrow ABI
// (generate via `npx hardhat compile` -> artifacts/contracts/FreelanceEscrow.sol).
export function NewJobForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [freelancer, setFreelancer] = useState("");
  const [milestones, setMilestones] = useState(1);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // 1. await writeContract({ ...escrowConfig, functionName: "createJob", args: [freelancer, milestones] })
    // 2. once you have the jobId from the emitted event, POST metadata to backend:
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, freelancer, milestones }),
    });
    setTitle("");
    setDescription("");
    setFreelancer("");
    setMilestones(1);
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 8, margin: "1.5rem 0" }}>
      <input placeholder="Job title" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <textarea
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        required
      />
      <input
        placeholder="Freelancer wallet address (0x...)"
        value={freelancer}
        onChange={(e) => setFreelancer(e.target.value)}
        required
      />
      <input
        type="number"
        min={1}
        value={milestones}
        onChange={(e) => setMilestones(Number(e.target.value))}
      />
      <button type="submit">Post job</button>
    </form>
  );
}
