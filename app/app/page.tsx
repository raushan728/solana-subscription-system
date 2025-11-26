"use client";

import { useSubscription } from "./hooks/useSubscription";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { motion } from "framer-motion";
import { ShieldCheck, Zap, Repeat, Box } from "lucide-react";

export default function Home() {
  const { subscribe, loading } = useSubscription(); 
  const PLAN_OWNER = "EmM3vnCHbBdJDsVrUuyMWw87c6HPUhQHz3DNKHuZkRwJ"; 

  return (
    <main className="min-h-screen bg-black text-white relative overflow-hidden selection:bg-purple-500 selection:text-white">
      {/* --- BACKGROUND GLOW EFFECTS --- */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-green-500/20 rounded-full blur-[120px]" />
      </div>

      {/* --- NAVBAR --- */}
      <nav className="flex justify-between items-center p-6 max-w-7xl mx-auto backdrop-blur-md bg-white/5 border-b border-white/10 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Box className="text-purple-500 w-8 h-8" />
          <span className="text-xl font-bold tracking-tighter">
            SOL<span className="text-purple-400">SUBS</span>
          </span>
        </div>
        <div>
          <div className="hover:scale-105 transition-transform duration-200">
            <WalletMultiButton
              style={{
                backgroundColor: "#9333ea",
                borderRadius: "12px",
                fontWeight: "bold",
              }}
            />
          </div>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <div className="flex flex-col items-center justify-center pt-20 pb-20 px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-500 to-green-400">
            Future of Payments <br /> on Solana
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="text-gray-400 text-lg md:text-xl max-w-2xl mb-10"
        >
          Subscribe to your favorite services using crypto. Secure,
          decentralized, and automated recurring payments directly on-chain.
        </motion.p>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, type: "spring" }}
          className="flex gap-4"
        >
          <button
            onClick={() => subscribe(PLAN_OWNER)}
            disabled={loading} // Ab ye error nahi dega kyunki 'loading' upar define hai
            className="px-8 py-4 bg-white text-black font-bold rounded-full hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            {loading ? "Processing..." : "Subscribe Now (1 SOL)"}
          </button>
          <button className="px-8 py-4 border border-white/20 bg-white/5 backdrop-blur-lg rounded-full hover:bg-white/10 transition-colors">
            View Plans
          </button>
        </motion.div>
      </div>

      {/* --- FEATURES GRID --- */}
      <div className="max-w-7xl mx-auto px-6 pb-24 grid grid-cols-1 md:grid-cols-3 gap-8">
        <FeatureCard
          icon={<ShieldCheck className="w-10 h-10 text-green-400" />}
          title="Secure Vaults"
          desc="Your funds are locked in secure PDAs and only released when the billing cycle hits."
        />
        <FeatureCard
          icon={<Repeat className="w-10 h-10 text-blue-400" />}
          title="Recurring Billing"
          desc="Automated monthly payments without manual transactions. Set it and forget it."
        />
        <FeatureCard
          icon={<Zap className="w-10 h-10 text-purple-400" />}
          title="Lightning Fast"
          desc="Powered by Solana's high TPS. Transactions confirm in milliseconds."
        />
      </div>
    </main>
  );
}

// Helper Component
function FeatureCard({ icon, title, desc }: { icon: any; title: string; desc: string; }) {
  return (
    <motion.div
      whileHover={{ y: -10 }}
      className="p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-lg hover:border-purple-500/50 transition-colors"
    >
      <div className="mb-4 bg-white/5 w-16 h-16 rounded-full flex items-center justify-center">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-400">{desc}</p>
    </motion.div>
  );
}