import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CornerNav } from "../components/CornerNav";
import { KPICard } from "../components/KPICard";
import { fadeUp } from "../utils/animations";
import {
  buildLifecycleSeries,
  co2Reduced,
  estimatedValueRecovered,
  landfillDiverted,
  netCostSavings,
  RETURN_REASONS,
} from "../utils/calculations";

export default function DashboardPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const brand = params.get("brand") || "Your Brand";
  const qty = parseInt(params.get("qty") || "500", 10);
  const price = parseFloat(params.get("price") || "22.5");
  const safeQty = Number.isFinite(qty) ? Math.min(50000, Math.max(0, qty)) : 500;
  const safePrice = Number.isFinite(price) ? price : 22.5;

  const decodedBrand = useMemo(() => {
    try {
      return decodeURIComponent(brand);
    } catch {
      return brand;
    }
  }, [brand]);

  const valueRecovered = estimatedValueRecovered(safeQty, safePrice);
  const savings = netCostSavings(safeQty);
  const landfill = landfillDiverted(safeQty);
  const co2 = co2Reduced(safeQty);
  const lifecycleData = useMemo(() => buildLifecycleSeries(safeQty), [safeQty]);

  const [ctaDone, setCtaDone] = useState(false);
  const [email, setEmail] = useState("");

  return (
    <div className="min-h-screen bg-[--bg] pb-24">
      <CornerNav />
      <main className="mx-auto max-w-[1100px] px-12 py-20">
        <button
          type="button"
          className="mb-10 block text-left text-xs font-medium uppercase tracking-[1px] text-[--text-muted] transition-colors hover:text-[--text-primary]"
          onClick={() => navigate("/")}
        >
          ← Recalculate
        </button>
        <header className="mb-16">
          <motion.p
            className="mb-3 text-xs font-medium uppercase tracking-[3px] text-[--text-muted]"
            {...fadeUp(0)}
          >
            Returns Intelligence - {decodedBrand}
          </motion.p>
          <motion.h1
            className="font-display mb-4 text-5xl italic leading-tight text-[--text-primary]"
            {...fadeUp(0.1)}
          >
            Here&apos;s what your data looks like with Cirqlo.
          </motion.h1>
          <motion.p className="text-sm text-[--text-muted]" {...fadeUp(0.2)}>
            Based on {safeQty.toLocaleString()} monthly returns at an average retail price of $
            {safePrice}...
          </motion.p>
        </header>

        <section className="mb-16 grid grid-cols-5 gap-4">
          <KPICard
            label="Monthly Returns Processed"
            value={safeQty}
            unit="units / mo"
            motionDelay={0.3}
          />
          <KPICard
            label="Estimated Value Recovered"
            value={valueRecovered}
            unit="est. monthly ($)"
            motionDelay={0.4}
          />
          <KPICard
            label="Net Cost Savings"
            value={savings}
            unit="vs. current disposal ($)"
            motionDelay={0.5}
            accent
          />
          <KPICard
            label="Landfill Diverted"
            value={landfill}
            unit="lbs / mo"
            motionDelay={0.6}
          />
          <KPICard
            label="CO2e Reduced"
            value={co2}
            unit="kg / mo"
            motionDelay={0.7}
          />
        </section>

        <section className="mb-16 grid grid-cols-2 gap-6">
          <motion.article
            className="rounded-[var(--radius-card)] border border-[--border] bg-[--bg-card] p-8 shadow-[var(--shadow-card)]"
            {...fadeUp(0.4)}
          >
            <h2 className="mb-6 text-xs font-medium uppercase tracking-[2px] text-[--text-muted]">
              Lifecycle Outcomes
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={lifecycleData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "#9E9891" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide domain={["auto", "auto"]} />
                <Tooltip
                  contentStyle={{
                    background: "#E6E2DB",
                    border: "1px solid rgba(60,55,48,0.12)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="Recycled"
                  stroke="#3D5A4C"
                  fill="#3D5A4C"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="Reused"
                  stroke="#7A9B8A"
                  fill="#7A9B8A"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="Diverted"
                  stroke="#B5C9BF"
                  fill="#B5C9BF"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.article>

          <motion.article
            className="rounded-[var(--radius-card)] border border-[--border] bg-[--bg-card] p-8 shadow-[var(--shadow-card)]"
            {...fadeUp(0.4)}
          >
            <h2 className="mb-6 text-xs font-medium uppercase tracking-[2px] text-[--text-muted]">
              Return Reasons
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                layout="vertical"
                data={[...RETURN_REASONS]}
                margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
              >
                <XAxis type="number" domain={[0, 40]} hide />
                <YAxis
                  type="category"
                  dataKey="reason"
                  width={130}
                  tick={{ fontSize: 11, fill: "#6B6660" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Bar
                  dataKey="pct"
                  fill="#3D5A4C"
                  opacity={0.75}
                  barSize={10}
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </motion.article>
        </section>

        <motion.section
          className="border-t border-[--border] py-16 text-center"
          {...fadeUp(0.3)}
        >
          <p className="mb-3 text-xs font-medium uppercase tracking-[3px] text-[--text-muted]">
            READY TO GET STARTED
          </p>
          <h2 className="font-display mb-4 text-5xl italic text-[--text-primary]">Make this real.</h2>
          <p className="mb-10 text-sm text-[--text-muted]">
            We&apos;ll reach out within 24 hours...
          </p>
          {ctaDone ? (
            <p className="font-display text-xl italic text-[--text-primary]">
              We&apos;ll be in touch soon.
            </p>
          ) : (
            <form
              className="mx-auto flex max-w-xl gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                setCtaDone(true);
              }}
            >
              <input
                className="flex-1 rounded-[var(--radius-btn)] border border-[--border] bg-[--bg-card] px-4 py-3 text-sm text-[--text-primary] outline-none transition-colors focus:border-[--accent]"
                type="email"
                required
                placeholder="Work email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button
                type="submit"
                className="rounded-[var(--radius-btn)] bg-[--text-primary] px-6 py-3 text-sm font-medium text-[--bg] transition-colors hover:bg-[--accent]"
              >
                Get Started
              </button>
            </form>
          )}
        </motion.section>
      </main>
    </div>
  );
}
