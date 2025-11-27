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

  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscriptionData, setSubscriptionData] = useState<any>(null);

  useEffect(() => {
    if (wallet) {
      const provider = new anchor.AnchorProvider(connection, wallet, {});
      const program = new anchor.Program(idl as any, provider);
      setProgram(program);
    }
  }, [connection, wallet]);
  const checkSubscription = async (planOwnerAddress: string) => {
    if (!program || !wallet) return;

    try {
      const planOwner = new PublicKey(planOwnerAddress);

      const [planPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("plan"), planOwner.toBuffer()],
        program.programId
      );

      const [subscriptionPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("subscription"), wallet.publicKey.toBuffer(), planPda.toBuffer()],
        program.programId
      );
      const account = await program.account.subscriptionAccount.fetch(subscriptionPda);

      console.log("Subscription Data:", account);

      if (account.isActive) {
        setIsSubscribed(true);
        setSubscriptionData(account);
      } else {
        setIsSubscribed(false);
      }

    } catch (error) {
      console.log("Not subscribed or account not found.");
      setIsSubscribed(false);
    }
  };


  const subscribe = async (planOwnerAddress: string) => {
    if (!program || !wallet) return;

    try {
      setLoading(true);
      const planOwner = new PublicKey(planOwnerAddress);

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

      alert("Success! Subscribed.");
      await checkSubscription(planOwnerAddress);

    } catch (error) {
      console.error(error);
      alert("Error subscribing: " + error);
    } finally {
      setLoading(false);
    }
  };
  const cancelSubscription = async (planOwnerAddress: string) => {
    if (!program || !wallet) return;

    try {
      setLoading(true);
      const planOwner = new PublicKey(planOwnerAddress);

      const [planPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("plan"), planOwner.toBuffer()],
        program.programId
      );

      const [subscriptionPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("subscription"), wallet.publicKey.toBuffer(), planPda.toBuffer()],
        program.programId
      );

      const tx = await program.methods
        .cancelSubscription()
        .accounts({
          subscription: subscriptionPda,
          user: wallet.publicKey,
        } as any)
        .rpc();

      alert("Subscription Cancelled!");
      setIsSubscribed(false);

    } catch (error) {
      console.error(error);
      alert("Error cancelling: " + error);
    } finally {
      setLoading(false);
    }
  };

  return { subscribe, cancelSubscription, checkSubscription, isSubscribed, loading, subscriptionData };
};