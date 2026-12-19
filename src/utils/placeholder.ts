
type Tone = "green" | "gold" | "mist";
const PALETTE: Record<Tone, [string, string, string]> = {
  green: ["#0e3f21", "#14532D", "#16A34A"],
  gold: ["#7a5c08", "#D4A017", "#f6ecc9"],
  mist: ["#d6e6db", "#eef4ef", "#16A34A"],
};

/**
 * Abstract on-brand placeholder (inline SVG, zero network). Deterministic per seed.
 * Replace the `image` fields in src/data/mock with real photos (e.g. "/images/food-drive.webp").
 */
export function placeholderImage(seed: number, tone: Tone = "green", w = 800, h = 500): string {
  let s = seed * 9301 + 49297;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const [bg, mid, hi] = PALETTE[tone];
  let shapes = "";
  for (let i = 0; i < 4; i++) {
    shapes += `<circle cx='${(rnd() * w).toFixed(0)}' cy='${(rnd() * h).toFixed(0)}' r='${(90 + rnd() * 190).toFixed(0)}' fill='${i % 2 ? hi : mid}' opacity='${(0.25 + rnd() * 0.35).toFixed(2)}'/>`;
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='xMidYMid slice'><rect width='${w}' height='${h}' fill='${bg}'/>${shapes}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
