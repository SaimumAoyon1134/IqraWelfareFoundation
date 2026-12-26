import { ArchFrame, Glow } from "./ArchFrame";
import { useScene, type SceneBuilder } from "./useScene";

/** One stem, seven ears: where each stalk leaves the stem, its curve, and the ear's position and tilt. */
const EARS = [
  { d: "M180 312C150 306 116 290 98 262", x: 98, y: 262, r: -34 },
  { d: "M180 312C210 306 244 290 262 262", x: 262, y: 262, r: 34 },
  { d: "M180 270C152 262 122 238 108 204", x: 108, y: 204, r: -26 },
  { d: "M180 270C208 262 238 238 252 204", x: 252, y: 204, r: 26 },
  { d: "M180 228C164 218 146 194 140 160", x: 140, y: 160, r: -14 },
  { d: "M180 228C196 218 214 194 220 160", x: 220, y: 160, r: 14 },
  { d: "M180 228C180 205 180 180 180 146", x: 180, y: 146, r: 0 },
];
const GRAINS = [0, 1, 2, 3];

const build: SceneBuilder = (tl, q) => {
  tl.from(q(".seed"), { y: -90, opacity: 0, duration: 0.9, ease: "power2.in" })
    .from(q(".stem"), { strokeDashoffset: 1, opacity: 0, duration: 1.3, ease: "power2.inOut" }, ">0.1")
    .from(q(".leaf"), { scale: 0, transformOrigin: "0% 100%", duration: 0.6, ease: "power2.out", stagger: 0.12 }, "<0.6")
    .from(q(".stalk"), { strokeDashoffset: 1, opacity: 0, duration: 0.6, ease: "power2.out", stagger: 0.32 }, ">-0.2")
    .from(q(".ear"), { scale: 0, transformOrigin: "50% 100%", duration: 0.7, ease: "back.out(1.4)", stagger: 0.32 }, "<0.35")
    .from(q(".glow"), { opacity: 0, duration: 1.2 }, "<1")
    .addLabel("ambient")
    .to(q(".plant"), { rotation: 1.4, svgOrigin: "180 352", duration: 1.5, ease: "sine.inOut", yoyo: true, repeat: 1 })
    .to(q(".plant"), { rotation: -1.4, svgOrigin: "180 352", duration: 1.5, ease: "sine.inOut", yoyo: true, repeat: 1 });
};

export function SeedScene() {
  const ref = useScene(build);
  return (
    <ArchFrame ref={ref} sky={["#fffdf5", "#f3e3b0"]}>
      <Glow className="glow" cx={180} cy={180} r={150} />
      <g className="plant" strokeLinecap="round" fill="none">
        <path className="stem" d="M180 352V226" stroke="#14532d" strokeWidth="6" pathLength={1} strokeDasharray="1" />
        <path className="leaf" d="M182 340C200 330 212 330 226 318C214 344 200 346 182 340Z" fill="#16a34a" />
        {EARS.map((e) => (
          <g key={e.d}>
            <path className="stalk" d={e.d} stroke="#1f7a42" strokeWidth="4" pathLength={1} strokeDasharray="1" />
            <g transform={`translate(${e.x} ${e.y}) rotate(${e.r})`}>
              <g className="ear" fill="#d4a017" stroke="#a87b0c" strokeWidth="1">
                {GRAINS.map((g) => (
                  <g key={g}>
                    <ellipse cx="-6" cy={-6 - g * 11} rx="4.5" ry="8" transform={`rotate(-24 -6 ${-6 - g * 11})`} />
                    <ellipse cx="6" cy={-6 - g * 11} rx="4.5" ry="8" transform={`rotate(24 6 ${-6 - g * 11})`} />
                  </g>
                ))}
                <ellipse cx="0" cy="-51" rx="4.5" ry="9" />
              </g>
            </g>
          </g>
        ))}
      </g>
      <path d="M0 360C70 342 130 350 180 350S300 342 360 360V428H0Z" fill="#14532d" />
      <path d="M0 384C90 368 230 392 360 374V428H0Z" fill="#0e3f21" />
      <ellipse className="seed" cx="180" cy="362" rx="9" ry="13" fill="#d4a017" stroke="#f6ecc9" strokeWidth="2" />
    </ArchFrame>
  );
}
