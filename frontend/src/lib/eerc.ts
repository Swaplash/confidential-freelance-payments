// Thin wrapper around @avalabs/eerc-sdk for this app's needs: derive an eERC
// keypair from the connected wallet, encrypt a payment amount, and produce the
// zk-proof the FreelanceEscrow contract expects in fundJob/releaseMilestone/refund.
//
// This file is a scaffold — wire it up against the SDK's real API once you've
// run through the "Creating your own eERC token" walkthrough at
// https://build.avax.network/academy/encrypted-erc
//
// import { EERC } from "@avalabs/eerc-sdk";

export async function encryptAmount(amountUsdCents: number, recipientPublicKey: string) {
  // TODO: replace with real SDK call, e.g.:
  // const eerc = new EERC(provider, signer, tokenAddress);
  // const { encryptedAmount, proof } = await eerc.transfer(recipientPublicKey, amountUsdCents);
  // return { encryptedAmount, proof };
  throw new Error("encryptAmount: wire up @avalabs/eerc-sdk here (see comment above)");
}

export async function decryptOwnBalance() {
  // TODO: const eerc = new EERC(provider, signer, tokenAddress);
  // return eerc.getDecryptedBalance();
  throw new Error("decryptOwnBalance: wire up @avalabs/eerc-sdk here (see comment above)");
}
