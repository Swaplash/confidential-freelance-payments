# Setup — Windows + PowerShell + VS Code, zero to deployed

Every command below is PowerShell, run inside VS Code's integrated terminal
(`` Ctrl+` ``). Run them from the folder where you want the project to live, e.g. `C:\dev`.

## Prerequisites (one-time)

```powershell
# Check versions first — if these fail, install from the links below
node -v      # need 18+
git --version
```

- Node.js 18+: https://nodejs.org (LTS installer)
- Git: https://git-scm.com/download/win
- VS Code: https://code.visualstudio.com
- MetaMask browser extension: https://metamask.io

**Common error:** `node : The term 'node' is not recognized...` → Node wasn't added to
PATH. Reinstall Node.js and check "Add to PATH" during setup, then close and reopen
VS Code.

## 1. Get testnet AVAX (needed before any deploy)

1. Open MetaMask → Add Network → Avalanche Fuji Testnet (chain ID `43113`, RPC
   `https://api.avax-test.network/ext/bc/C/rpc`)
2. Copy your wallet address
3. Go to https://core.app/tools/testnet-faucet/ (or https://faucet.avax.network/),
   paste your address, request test AVAX (do this for **two** wallets — client and
   freelancer test accounts)

**Common error:** faucet says "rate limited" → wait an hour, or use a second faucet
(Chainlink faucet also supports Fuji).

## 2. Clone / initialize the repo

```powershell
cd C:\dev
git clone https://github.com/<your-username>/confidential-freelance-payments.git
cd confidential-freelance-payments
```

If you're starting from these generated files instead of a fresh clone, skip to step 3.

## 3. Install contract dependencies

```powershell
npm install
```

**Expected output:** a `node_modules` folder appears, no red `npm error` lines.
**Common error:** `npm error code EACCES` on Windows is rare but if it happens, run
VS Code as Administrator once for this install.

## 4. Add the real EncryptedERC contracts

The escrow contract references `IEncryptedERC` as an interface. Pull in the real,
audited contracts instead of writing crypto yourself:

```powershell
npm install @avalabs/eerc-sdk
git clone https://github.com/ava-labs/EncryptedERC.git eerc-reference
```

Follow `eerc-reference/`'s own README to deploy a **Standalone** EncryptedERC token to
Fuji (it has its own Hardhat scripts, e.g. `scripts/deploy-standalone.ts`). Copy the
deployed token address — you'll need it in step 6.

**Common error:** circuit/proving-key files are large; if `git clone` seems stuck,
it's downloading the `.zkey` files — let it finish (can take a few minutes).

## 5. Compile the escrow contract

```powershell
npx hardhat compile
```

**Expected output:** `Compiled X Solidity files successfully`.
**Common error:** `HH606: Compilation failed` — check the Solidity version in
`hardhat.config.js` matches `pragma solidity 0.8.27;` in the contract.

## 6. Configure environment variables

```powershell
Copy-Item .env.example .env
notepad .env
```

Fill in:
```
PRIVATE_KEY=<your test wallet's private key, no quotes>
FUJI_RPC_URL=https://api.avax-test.network/ext/bc/C/rpc
EERC_TOKEN_ADDRESS=<address from step 4>
```

**Never commit `.env`** — it's already in `.gitignore`.

**Common error:** `Error: invalid private key` — the key must NOT include the `0x`
prefix inconsistency; copy it exactly as MetaMask exports it (Account details → Export
Private Key), keep the `0x` prefix.

## 7. Run tests

```powershell
npx hardhat test
```

**Expected output:** all tests pass (uses `MockEncryptedERC.sol`, no real proofs needed).

## 8. Deploy escrow to Fuji

```powershell
npm run deploy:fuji
```

**Expected output:** `FreelanceEscrow deployed to: 0x...` — save this address.
**Common error:** `insufficient funds for gas` → go back to step 1, get more testnet AVAX.

## 9. Verify on Snowtrace (optional but looks good for submission)

```powershell
npx hardhat verify --network fuji <ESCROW_ADDRESS> <EERC_TOKEN_ADDRESS>
```

## 10. Run the backend

```powershell
cd backend
npm install
Copy-Item .env.example .env    # if you add backend-specific vars later
npm run dev
```

**Expected output:** `CFP backend listening on :4000`. Test it:
```powershell
curl http://localhost:4000/health
```

## 11. Run the frontend

Open a **new** PowerShell tab (`Ctrl+Shift+5` in VS Code terminal):

```powershell
cd C:\dev\confidential-freelance-payments\frontend
npm install
Copy-Item .env.example .env.local
notepad .env.local
```

Fill in:
```
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_ESCROW_ADDRESS=<from step 8>
NEXT_PUBLIC_EERC_TOKEN_ADDRESS=<from step 4>
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=<get free ID at https://cloud.walletconnect.com>
```

```powershell
npm run dev
```

Open http://localhost:3000, connect MetaMask (Fuji network), and you should see the
job posting form.

**Common error:** blank page / hydration error → make sure `NEXT_PUBLIC_*` vars are
set before `npm run dev` (Next.js reads them at boot, restart the dev server after
editing `.env.local`).

## 12. Git init, commit, push

```powershell
cd C:\dev\confidential-freelance-payments
git init
git add .
git commit -m "Initial MVP: escrow contract, frontend, backend scaffold"
git branch -M main
git remote add origin https://github.com/<your-username>/confidential-freelance-payments.git
git push -u origin main
```

**Common error:** `remote: Repository not found` → create the empty repo on GitHub
first (github.com/new), don't initialize it with a README there (avoids merge
conflicts with this one).

**Common error:** `fatal: Authentication failed` → GitHub no longer accepts passwords
over HTTPS. Either use the GitHub CLI (`gh auth login`) or set up a Personal Access
Token as your password when prompted.

## Deploying the frontend/backend (Day 2)

- **Frontend → Vercel:** `npm i -g vercel`, then from `frontend/`: `vercel --prod`
  (set the same `NEXT_PUBLIC_*` env vars in the Vercel dashboard)
- **Backend → Render:** push to GitHub, then in Render dashboard "New Web Service",
  point at the repo, root directory `backend`, build command `npm install`, start
  command `npm start`
