import { motion } from "framer-motion";
import { CornerNav } from "../components/CornerNav";
import { Calculator } from "../components/Calculator";
import { fadeUp } from "../utils/animations";

export function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[--bg]">
      <CornerNav />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
        <header className="mb-10 text-center">
          <motion.p
            className="mb-2 text-sm font-medium uppercase tracking-[2px] text-[--text-muted]"
            {...fadeUp(0)}
          >
            Your returns are
          </motion.p>
          <motion.p
            className="font-display text-6xl italic leading-tight text-[--text-primary]"
            {...fadeUp(0.1)}
          >
            costing you more than you think.
          </motion.p>
        </header>
        <Calculator />
      </div>
    </div>
  );
}
