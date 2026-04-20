import { motion } from "framer-motion";
import { useCountUp } from "../hooks/useCountUp";
import { fadeUp } from "../utils/animations";

type KPICardProps = {
  label: string;
  value: number;
  unit: string;
  motionDelay: number;
  accent?: boolean;
};

export function KPICard({
  label,
  value,
  unit,
  motionDelay,
  accent,
}: KPICardProps) {
  const display = useCountUp(value, 1.2);

  return (
    <motion.article
      className={`flex min-h-[180px] flex-col justify-between rounded-[var(--radius-card)] border bg-[--bg-card] px-6 py-7 shadow-[var(--shadow-card)] transition duration-200 hover:-translate-y-0.5 hover:bg-[--bg-card-hover] ${
        accent ? "border-[--accent]" : "border-[--border]"
      }`}
      {...fadeUp(motionDelay)}
    >
      <p className="mb-auto text-xs font-medium uppercase tracking-[2px] text-[--text-muted]">
        {label}
      </p>
      <p className="font-display text-4xl font-semibold text-[--text-primary]">
        {display.toLocaleString()}
      </p>
      <p className="text-xs text-[--text-muted]">{unit}</p>
    </motion.article>
  );
}
