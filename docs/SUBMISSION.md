# Builder Hub Submission — Confidential Freelance Payments

## Project Overview
A privacy-preserving escrow platform for freelance work on Avalanche. Job metadata
(title, parties, status) is public for trust and discoverability; payment amounts and
balances are encrypted end-to-end using eERC, so neither the amount a business pays
nor a freelancer's total earnings are visible on-chain.

## Detailed Description
Freelance marketplaces built on public blockchains leak sensitive financial data by
default — every payment amount and running balance is readable by anyone. Confidential
Freelance Payments (CFP) fixes this while keeping the trust guarantees that make
crypto escrow useful in the first place: funds are locked in a smart contract until
the client approves a milestone, with no platform custody risk and instant settlement.
`FreelanceEscrow.sol` handles the public state machine (job created → funded →
milestone submitted → released → withdrawn); `EncryptedERC` (Standalone eERC token)
handles every transfer of value using zk-SNARK proofs and homomorphic encryption, so
amounts stay private on-chain and are only ever decrypted client-side by the sender
and recipient.

## Tech Stack
Solidity 0.8.27 + Hardhat, `ava-labs/EncryptedERC` + `@avalabs/eerc-sdk`, Avalanche
Fuji C-Chain, Next.js 14 + wagmi/viem + RainbowKit, Node.js/Express + SQLite for
off-chain job metadata.

## Innovation
Most "privacy on Avalanche" demos wrap a single token transfer. CFP applies eERC to a
full multi-step business workflow — escrow, milestone approval, partial releases,
refunds — while keeping only the money private and everything else (job status,
parties, deadlines) public and queryable, which is what real freelance platforms
actually need for dispute resolution and discoverability.

## Privacy Implementation
Every value-transfer function in `FreelanceEscrow.sol` (`fundJob`, `releaseMilestone`,
`refund`) takes an `encryptedAmount` + zk-`proof` pair generated client-side via
`@avalabs/eerc-sdk`, and forwards them to a Standalone `EncryptedERC` token contract.
The escrow contract itself never sees a plaintext amount — it only routes ciphertext
between parties and enforces the state machine. Balances are stored as encrypted
values inside `EncryptedERC`; only the holder (and an optional rotatable auditor, per
eERC's built-in compliance feature) can decrypt them.

## GitHub Description
Privacy-preserving freelance escrow on Avalanche. Public job metadata, encrypted
payments via eERC. Built for Team1 India SpeedRun — Privacy on Avalanche track.

## Demo Script (2–3 min)
1. Two MetaMask wallets on Fuji: "Acme Co" (client) and "Freelancer" — show both have
   testnet AVAX and cUSD (eERC token) balances that are visibly encrypted in the UI.
2. As Acme Co: post a job ("Landing page redesign", 1 milestone), fund it — point out
   the amount never appears in the transaction data, only ciphertext.
3. As Freelancer: mark the milestone submitted.
4. As Acme Co: release the milestone — funds move, still encrypted.
5. As Freelancer: decrypt and show the received balance client-side — prove the
   number only exists on the recipient's screen, never on a public explorer.
6. Show the job on Snowtrace: status/parties visible, amount is ciphertext.

## Presentation Outline
1. Problem — public payroll on a public chain (30s)
2. Why Avalanche + eERC over a Private L1 (30s)
3. Live demo (2 min)
4. Architecture diagram (30s)
5. Roadmap — dispute resolution, reputation, multi-token (30s)

## Submission Checklist
- [ ] Contracts deployed to Fuji, addresses in README
- [ ] Contract verified on Snowtrace
- [ ] Frontend deployed (Vercel URL)
- [ ] Backend deployed (Render URL)
- [ ] GitHub repo public, README complete, LICENSE present
- [ ] Demo video recorded (screen capture of the script above)
- [ ] Architecture diagram included in `docs/`
- [ ] Submitted via Builder Hub with team members tagged
