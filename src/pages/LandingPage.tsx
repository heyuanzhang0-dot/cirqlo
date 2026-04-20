import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { CornerNav } from "../components/CornerNav";
import { fadeIn, fadeUp } from "../utils/animations";

const painPoints = [
  {
    number: "01",
    title: "Retailers",
    body: "Every returned product costs $20–$30 to process. Most are destroyed with zero recovery value.",
  },
  {
    number: "02",
    title: "Brands",
    body: "Return rates are rising but brands have no visibility into why. No SKU-level data, no root cause.",
  },
  {
    number: "03",
    title: "Planet",
    body: "Millions of usable beauty products end up in landfill every year. Preventable waste with no system to stop it.",
  },
];

export function LandingPage() {
  const navigate = useNavigate();

  const goToCalculator = () => navigate("/calculator");

  const ctaClasses =
    "inline-flex items-center gap-2 bg-[--text-primary] text-[--bg] rounded-[--radius-btn] px-8 py-[14px] font-sans text-sm font-medium uppercase tracking-[2px] transition-colors duration-300 hover:bg-[--accent]";

  return (
    <div className="relative min-h-screen bg-[--bg] text-[--text-primary]">
      <CornerNav />

      {/* Hero */}
      <section className="relative flex min-h-screen flex-col items-center justify-center px-12 text-center">
        <motion.div
          className="mb-8 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[--text-primary]"
          {...fadeIn(0)}
        >
          <span className="block h-3 w-3 rounded-full bg-[--text-primary]" />
        </motion.div>

        <motion.h1
          className="font-display mb-6 text-6xl font-normal italic leading-none tracking-tight text-[--text-primary] md:text-8xl"
          {...fadeUp(0.1)}
        >
          Closing the loop for beauty.
        </motion.h1>

        <motion.p
          className="mx-auto mb-12 max-w-[520px] text-base leading-relaxed text-[--text-secondary] md:text-lg"
          {...fadeUp(0.2)}
        >
          Cirqlo is a return intelligence platform built for the beauty
          industry. We turn returned products into data, donations, and
          recovered value, while keeping as much as possible out of landfill.
        </motion.p>

        <motion.button
          type="button"
          onClick={goToCalculator}
          className={ctaClasses}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          {...fadeUp(0.3)}
        >
          Try the Demo →
        </motion.button>

        <motion.span
          className="absolute bottom-10 text-xs uppercase tracking-[2px] text-[--text-muted]"
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          scroll
        </motion.span>
      </section>

      {/* The Problem */}
      <section className="mx-auto max-w-[1100px] border-t border-[--border] px-12 py-[120px]">
        <motion.p
          className="mb-16 text-center text-xs uppercase tracking-[3px] text-[--text-muted]"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          THE PROBLEM
        </motion.p>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-3">
          {painPoints.map((point, i) => (
            <motion.div
              key={point.number}
              className="text-center"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{
                duration: 0.55,
                delay: i * 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <p className="font-display mb-4 text-5xl italic text-[--text-muted]">
                {point.number}
              </p>
              <p className="mb-3 text-sm font-semibold uppercase tracking-[2px] text-[--text-primary]">
                {point.title}
              </p>
              <p className="mx-auto max-w-xs text-sm leading-relaxed text-[--text-secondary]">
                {point.body}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Our Solution */}
      <section className="mx-auto max-w-[800px] border-t border-[--border] px-12 py-[120px] text-center">
        <motion.p
          className="mb-6 text-xs uppercase tracking-[3px] text-[--text-muted]"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          OUR SOLUTION
        </motion.p>

        <motion.p
          className="font-display text-3xl font-normal italic leading-relaxed text-[--text-primary] md:text-4xl"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          We collect returned beauty products directly from retailers. Every
          item is inspected and sorted. Usable products are resold,
          semi-usable ones donated, the rest recycled through certified
          partners. At every step, we capture data. That data becomes your
          Returns Intelligence dashboard.
        </motion.p>
      </section>

      {/* Demo CTA */}
      <section className="mx-auto max-w-[700px] border-t border-[--border] px-12 py-[120px] text-center">
        <motion.p
          className="mb-6 text-xs uppercase tracking-[3px] text-[--text-muted]"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          SEE IT IN ACTION
        </motion.p>

        <motion.h2
          className="font-display mb-4 text-5xl font-normal italic leading-tight text-[--text-primary] md:text-6xl"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          See what your data looks like.
        </motion.h2>

        <motion.p
          className="mx-auto mb-10 max-w-[440px] text-sm leading-relaxed text-[--text-muted]"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          Enter your return volume and average price. In 30 seconds, we'll
          generate a personalized Returns Intelligence dashboard for your
          brand.
        </motion.p>

        <motion.button
          type="button"
          onClick={goToCalculator}
          className={ctaClasses}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          Try the Demo →
        </motion.button>

        <div className="mt-20 border-t border-[--border] pt-10 text-center text-xs text-[--text-muted]">
          Built by Heyuan, Teresa, Julianna & Carolina · IE New York College ·
          2026
        </div>
      </section>
    </div>
  );
}
