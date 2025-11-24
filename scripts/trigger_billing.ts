import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { SolanaSubscriptionSystem } from "../target/types/solana_subscription_system";

async function main() {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace
    .SolanaSubscriptionSystem as Program<SolanaSubscriptionSystem>;

  const payer = provider.wallet;

  const serviceProviderKey = new anchor.web3.PublicKey(
    "EmM3vnCHbBdJDsVrUuyMWw87c6HPUhQHz3DNKHuZkRwJ"
  );
  const userKey = new anchor.web3.PublicKey(
    "EmM3vnCHbBdJDsVrUuyMWw87c6HPUhQHz3DNKHuZkRwJ"
  );

  const [planPDA] = anchor.web3.PublicKey.findProgramAddressSync(
    [Buffer.from("plan"), serviceProviderKey.toBuffer()],
    program.programId
  );
  const [subscriptionPDA] = anchor.web3.PublicKey.findProgramAddressSync(
    [Buffer.from("subscription"), userKey.toBuffer(), planPDA.toBuffer()],
    program.programId
  );
  const [vaultPDA] = anchor.web3.PublicKey.findProgramAddressSync(
    [Buffer.from("vault"), planPDA.toBuffer()],
    program.programId
  );
  console.log("Attempting to trigger billing...");
  console.log(`Subscription: ${subscriptionPDA.toBase58()}`);
  console.log(`Valut: ${vaultPDA.toBase58()}`);

  try {
    const tx = await program.methods
      .triggerBilling()
      .accounts({
        subscription: subscriptionPDA,
        serviceProvider: serviceProviderKey,
        vault: vaultPDA,
        plan: planPDA,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .rpc();
    console.log("Billing successful! Funds moved to Service Provider.");
    console.log(
      `Transaction Signature: https://explorer.solana.com/tx/${tx}?cluster=devnet`
    );
  } catch (error) {
    console.error("Billing Failed (Expected): error:", error);
  }
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
