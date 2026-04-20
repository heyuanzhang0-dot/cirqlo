import { motion } from "framer-motion";
import { fadeIn } from "../utils/animations";

export function CornerNav() {
  return (
    <motion.div
      className="fixed bottom-10 left-12 z-50 flex items-center gap-3"
      {...fadeIn(0.8)}
    >
      <img
        src="/cirqlo-logo.png"
        alt=""
        className="h-8 w-auto max-w-[120px] object-contain object-left"
      />
      <span className="font-display text-xl font-semibold tracking-widest text-[--text-primary]">
        cirqlo
      </span>
    </motion.div>
  );
}
