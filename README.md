# Confidential Freelance Payments (CFP)

Privacy-preserving escrow for freelance work on Avalanche. Businesses fund jobs and pay
freelancers using **eERC (Encrypted ERC-20)** so the payment amount and each party's
balance never appear on-chain in plaintext — only the two parties (and an optional
compliance auditor) can decrypt them. Job title/status is public; money is not.

Built for **Team1 India SpeedRun Hackathon** — Privacy on Avalanche track.

## 1. The problem in plain language

Every public blockchain payment is a spreadsheet the whole world can read. If a startup
pays a freelancer in AVAX/USDC on a normal chain, anyone can see the exact amount, look
up the freelancer's wallet, and see every other payment that wallet ever received —
their entire client list and income history. That kills adoption for real freelance
platforms: businesses don't want competitors seeing their payroll, freelancers don't
want clients seeing what everyone else pays them.

**Users:** freelancers who get paid in crypto, and the businesses/agencies who hire them.

**Why blockchain at all:** trustless escrow (funds locked until work is approved, no
platform custody risk), instant global settlement, no chargebacks, no Stripe/PayPal
freezing an account. The escrow logic (job state, release conditions) needs to be
on-chain for trust — but the *amount* doesn't need to be public. That's exactly the gap
eERC closes.

## 2. Why Avalanche

- Sub-second finality and near-zero gas fees make an escrow-with-many-small-transactions
  pattern (create job → fund → milestone release → withdraw) actually usable — the same
  flow on Ethereum L1 would cost more in gas than a freelance invoice is worth.
- eERC is a native Avalanche/AvaCloud standard with production Solidity contracts and a
  TypeScript SDK — no need to build zk circuits from scratch.
- EVM-compatible, so standard tooling (Hardhat, ethers.js, MetaMask) works unmodified.

## 3. eERC vs Private L1 — decision

**Chosen: eERC (Standalone mode), deployed on Avalanche Fuji C-Chain.**

| | eERC | Private L1 |
|---|---|---|
| Setup time for a 2-day hackathon | Hours (existing audited contracts + SDK) | Days (spin up a validator subnet, permissioning, still need privacy primitives on top) |
| What's hidden | Balances + transfer amounts (per-transaction privacy) | Whole-chain visibility restricted to permissioned members |
| Fits "two counterparties, rest of the world shouldn't see the number" | Yes — exactly this shape | Overkill — hides everything from everyone outside the L1, but freelancer/business relationships are 1:1, not a closed consortium |
| Composability | Stays on public Fuji/C-Chain, any wallet can hold the token | Isolated network, freelancers would need to bridge in |
| Built-in compliance/audit | Yes — rotatable auditor keys, useful if a business needs a tax record | N/A without extra work |

A Private L1 would make sense if this were a consortium of known enterprises settling
between themselves. CFP is closer to a public marketplace with two-party confidentiality,
so eERC's per-transaction encryption is the right primitive and is far faster to ship.

## 4. MVP scope

**In scope (Day 1–2):**
- Wallet connect (MetaMask, Fuji testnet)
- Deploy Standalone eERC token (`cUSD` – confidential USD-pegged test token) + register users
- `FreelanceEscrow.sol`: create job (title, description, freelancer address, milestone
  count — all public metadata), fund job with encrypted eERC transfer, freelancer marks
  milestone done, client releases encrypted payment, freelancer withdraws/decrypts balance
- Frontend: post a job, view "my jobs" (client + freelancer views), fund/release/withdraw
  buttons, client-side proof generation via `@avalabs/eerc-sdk`
- Backend: off-chain job metadata (title/description/status/deadline) in SQLite, indexed
  by on-chain job ID — keeps the chain lean, keeps money encrypted on-chain

**Explicitly out of scope for the MVP (future work):**
- Dispute arbitration / multi-sig release
- Reputation & review system
- Multi-token support (only cUSD test token for MVP)
- Mobile app
- Auditor/compliance dashboard UI (contract supports it, UI doesn't ship in 2 days)

## 5. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Smart contracts | Solidity 0.8.27, Hardhat | Standard, matches eERC repo tooling |
| Privacy | `@avalabs/eerc-sdk` + `ava-labs/EncryptedERC` contracts (Standalone mode) | Official, audited, has SDK for client-side proofs |
| Chain | Avalanche Fuji C-Chain (testnet) | Fast, cheap, EVM |
| Frontend | Next.js 14 (App Router) + wagmi + viem + RainbowKit | Fast to scaffold, good wallet UX |
| Backend | Node.js + Express + SQLite (better-sqlite3) | Matches stack you already know from BloodBridge; zero external DB setup for a 2-day build |
| Deployment | Vercel (frontend), Render (backend), Fuji (contracts) | Same pattern as BloodBridge |

## 6. Folder structure

```
confidential-freelance-payments/
├── contracts/              # Solidity contracts (Escrow wrapper around eERC)
├── scripts/                 # Hardhat deploy/interact scripts
├── test/                    # Hardhat tests
├── frontend/                 # Next.js app
│   └── src/{app,components,lib}
├── backend/                  # Express + SQLite metadata API
│   └── src/
├── docs/                     # Architecture, submission content
├── hardhat.config.js
├── .env.example
├── .gitignore
└── README.md
```

## 7. Architecture

```
 Client (business)                     Freelancer
      |  wagmi/viem + eerc-sdk               |  wagmi/viem + eerc-sdk
      v                                       v
 ┌─────────────────────── Next.js Frontend ───────────────────────┐
 │  connect wallet → generate eERC keys → encrypt amount client-side │
 └───────────────┬───────────────────────────────┬────────────────┘
                  |  on-chain tx (proof+ciphertext) |  metadata (title, status)
                  v                                  v
      ┌──────────────────────┐            ┌────────────────────────┐
      │ FreelanceEscrow.sol   │            │  Express API + SQLite   │
      │  + EncryptedERC.sol   │            │  (job title/desc/state) │
      │  (Avalanche Fuji)     │            └────────────────────────┘
      └──────────────────────┘
```

**Job lifecycle (on-chain state machine):** `Created → Funded → MilestoneSubmitted →
Released → Withdrawn` (or `Refunded` if the client cancels before funding is spent).
Only `jobId`, `client`, `freelancer`, and `status` are public. The funded/released
amounts are encrypted balances inside `EncryptedERC`.

## 8. 2-day roadmap (65–80% MVP in hour 1)

**Hour 1 (get to a demoable skeleton fast):**
- `npx hardhat init`, install `@avalabs/eerc-sdk`, copy in `EncryptedERC` contracts
- Write & compile `FreelanceEscrow.sol` skeleton (create/fund/release/withdraw, events)
- `npx create-next-app` frontend skeleton, wagmi + RainbowKit wired to Fuji
- Express + SQLite skeleton with `/jobs` CRUD
→ By end of hour 1 you can deploy, connect a wallet, and create a job (funding/eERC wiring comes next).

**Rest of Day 1:**
- Deploy Standalone eERC + register two test wallets, verify encrypted transfer works via script
- Wire `fundJob` → client-side proof gen → contract call
- Wire `releaseMilestone` / `withdraw`
- Job list UI (client view / freelancer view), fund/release buttons

**Day 2:**
- Backend integration (job metadata persists, statuses sync from chain events)
- Polish UI, error states, loading states, testnet AVAX faucet flow documented
- Write tests for escrow contract
- README, architecture diagrams, demo script, Builder Hub submission
- Deploy frontend (Vercel) + backend (Render), final Fuji deployment, tag release on GitHub

## Quick start

See `docs/SETUP.md` for full PowerShell, Windows + VS Code instructions from zero to
deployed.

## License

MIT — see `LICENSE`.
