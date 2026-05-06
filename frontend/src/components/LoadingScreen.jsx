import { motion } from "framer-motion";
import { Martini } from "lucide-react";

export default function LoadingScreen({ label = "Preparing the bar" }) {
  return (
    <div className="grid min-h-screen place-items-center bg-luxury-radial px-4">
      <motion.div
        className="glass-panel flex flex-col items-center rounded-lg px-10 py-9 text-center"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <motion.div
          animate={{ rotate: [0, -8, 8, 0], y: [0, -4, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="mb-4 grid h-14 w-14 place-items-center rounded-full border border-barrel-ember/40 bg-barrel-ember/10 text-barrel-ember"
        >
          <Martini size={28} />
        </motion.div>
        <p className="eyebrow">{label}</p>
        <div className="mt-5 h-1.5 w-48 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-barrel-ember"
            animate={{ x: ["-100%", "115%"] }}
            transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
          />
        </div>
      </motion.div>
    </div>
  );
}

