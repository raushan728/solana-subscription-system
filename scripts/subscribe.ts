import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { SolanaSubscriptionSystem } from "../target/types/solana_subscription_system";

async function main() {
    const provider = anchor.AnchorProvider.env();
    anchor.setProvider(provider);

    const program = anchor.workspace.SolanaSubscriptionSystem as Program<SolanaSubscriptionSystem>;

    const user = provider.wallet;
    const serviceProviderKey = new anchor.web3.PublicKey("EmM3vnCHbBdJDsVrUuyMWw87c6HPUhQHz3DNKHuZkRwJ");
    const [planPDA] = anchor.web3.PublicKey.findProgramAddressSync(
        [Buffer.from("plan"), serviceProviderKey.toBuffer()],
        program.programId
    );
    const [subscriptionPDA] = anchor.web3.PublicKey.findProgramAddressSync(
        [Buffer.from("subscription"), user.publicKey.toBuffer(), planPDA.toBuffer()],
        program.programId
    );
    const [vaultPDA] = anchor.web3.PublicKey.findProgramAddressSync(
        [Buffer.from("vault"), planPDA.toBuffer()],
        program.programId
    );

    console.log(`Subscribing user: ${user.publicKey.toBase58()}`);
    console.log(`To Plan: ${planPDA.toBase58()}`);
    console.log(`Subscription PDA: ${subscriptionPDA.toBase58()}`);
    console.log(`Vault PDA: ${vaultPDA.toBase58()}`);

    try {
        const tx = await program.methods
            .subscribe()
            .accounts({
                subscription: subscriptionPDA,
                plan: planPDA,
                vault: vaultPDA,
                user: user.publicKey,
                systemProgram: anchor.web3.SystemProgram.programId,
            }as any )
            .rpc();

        console.log("Successfully subscribed!");
        console.log(`Transaction Signature: https://explorer.solana.com/tx/${tx}?cluster=devnet`);
    } catch (error) {
        console.error("Error subscribing:", error);
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});