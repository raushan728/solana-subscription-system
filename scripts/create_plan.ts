import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { SolanaSubscriptionSystem } from "../target/types/solana_subscription_system";

async function main() {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace
    .SolanaSubscriptionSystem as Program<SolanaSubscriptionSystem>;

  const owner = provider.wallet;

  const price = new anchor.BN(1 * anchor.web3.LAMPORTS_PER_SOL); // 1 SOL
  const durationSeconds = new anchor.BN(30 * 24 * 60 * 60); // 30 days

  const [planPDA] = anchor.web3.PublicKey.findProgramAddressSync(
    [Buffer.from("plan"), owner.publicKey.toBuffer()],
    program.programId
  );

  console.log("Creating plan....");
  console.log(`Owner: ${owner.publicKey.toBase58()}`);
  console.log(`Plan PDA: ${planPDA.toBase58()}`);

  try {
    const tx = await program.methods
      .createPlan(price, durationSeconds)
      .accounts({
        // plan: planPDA,
        owner: owner.publicKey,
        // systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    console.log("Plan created successfully!");
    console.log(
      "Transaction Signature: `https://explorer.solana.com/tx/${tx}?cluster=devnet`"
    );
  } catch (err) {
    console.error(err);
  }
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
