export const CIRQLO_FEE_PER_UNIT = 8;
export const CURRENT_COST_PER_UNIT = 25;
export const USABLE_RATE = 0.45;
export const RESALE_RATE = 0.6;
export const LBS_PER_UNIT = 0.35;
export const CO2_PER_LB = 0.82;

export function estimatedValueRecovered(qty: number, price: number) {
  return Math.round(qty * USABLE_RATE * price * RESALE_RATE);
}

export function netCostSavings(qty: number) {
  return Math.round(qty * (CURRENT_COST_PER_UNIT - CIRQLO_FEE_PER_UNIT));
}

export function landfillDiverted(qty: number) {
  return Math.round(qty * LBS_PER_UNIT);
}

export function co2Reduced(qty: number) {
  return Math.round(qty * LBS_PER_UNIT * CO2_PER_LB);
}

export const LIFECYCLE_MONTHS = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr"];

export function buildLifecycleSeries(qty: number) {
  return LIFECYCLE_MONTHS.map((month, i) => ({
    month,
    Recycled: Math.round(qty * 0.25 * (0.7 + i * 0.05)),
    Reused: Math.round(qty * 0.2 * (0.6 + i * 0.07)),
    Diverted: Math.round(qty * 0.45 * (0.8 + i * 0.03)),
  }));
}

export const RETURN_REASONS = [
  { reason: "Formula / Performance", pct: 34 },
  { reason: "Defective Dropper", pct: 22 },
  { reason: "Packaging Damage", pct: 19 },
  { reason: "Irritation / Reaction", pct: 15 },
  { reason: "Wrong Shade", pct: 10 },
] as const;
