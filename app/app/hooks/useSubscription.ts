import { useAnchorWallet, useConnection } from "@solana/wallet-adapter-react";
import { useEffect, useState } from "react";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import * as anchor from "@coral-xyz/anchor";
import idl from "../utils/idl.json"; 
import { Buffer } from "buffer";

const PROGRAM_ID = new PublicKey("6CCzb1XqQR1ARmjfXw4CBsJgYpi4J9eovFHuSQXe8TWt"); 

export const useSubscription = () => {
  const { connection } = useConnection();
  const wallet = useAnchorWallet();
  const [program, setProgram] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (wallet) {
      const provider = new anchor.AnchorProvider(connection, wallet, {});
      const program = new anchor.Program(idl as any, provider);
      setProgram(program);
    }
  }, [connection, wallet]);

  const subscribe = async (planOwnerAddress: string) => {
    if (!program || !wallet) {
        alert("Please connect your wallet first!");
        return;
    }

    try {
      setLoading(true);
      const planOwner = new PublicKey(planOwnerAddress);

      // Buffer ab chalega kyunki humne upar import kiya hai
      const [planPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("plan"), planOwner.toBuffer()],
        program.programId
      );

      const [subscriptionPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("subscription"), wallet.publicKey.toBuffer(), planPda.toBuffer()],
        program.programId
      );

      const [vaultPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("vault"), planPda.toBuffer()],
        program.programId
      );

      const tx = await program.methods
        .subscribe()
        .accounts({
            subscription: subscriptionPda,
            plan: planPda,
            vault: vaultPda,
            user: wallet.publicKey,
            systemProgram: SystemProgram.programId,
        } as any)
        .rpc();

      console.log("Transaction Signature:", tx);
      alert("Success! Subscribed to plan.");
      
    } catch (error) {
      console.error("Error subscribing:", error);
      alert("Error subscribing: " + error);
    } finally {
      setLoading(false);
    }
  };

  return { subscribe, loading };
};