import { ArchFrame, Glow } from "./ArchFrame";
import { useScene, type SceneBuilder } from "./useScene";

const HEART = "M180 306C98 250 84 208 98 178C114 146 158 146 180 184C202 146 246 146 262 178C276 208 262 250 180 306Z";
const LIGHTS = [
  [92, 312, 3], [120, 346, 4], [152, 330, 2.5], [208, 344, 3.5], [240, 322, 3], [272, 340, 2.5],
  [74, 250, 2.5], [286, 256, 3], [104, 128, 3], [254, 130, 2.5], [150, 104, 2.5], [212, 100, 3.5],
] as const;

const build: SceneBuilder = (tl, q) => {
  tl.from(q(".heart"), { scale: 0.7, opacity: 0, transformOrigin: "50% 50%", duration: 1.2, ease: "power3.out" })
    .from(q(".glow"), { opacity: 0, scale: 0.6, transformOrigin: "50% 50%", duration: 1.4, ease: "power2.out" }, "<0.2")
    .from(q(".light"), { opacity: 0, y: 40, duration: 1.4, ease: "power2.out", stagger: 0.07 }, "<0.3")
    .addLabel("ambient")
    .to(q(".heart"), { scale: 1.05, transformOrigin: "50% 50%", duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: 3 }, "ambient")
    .to(q(".glow"), { scale: 1.14, transformOrigin: "50% 50%", duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: 3 }, "ambient")
    .to(q(".light"), { y: -20, opacity: 0.35, duration: 2, ease: "sine.inOut", yoyo: true, repeat: 1, stagger: 0.1 }, "ambient");
};

export function HeartScene() {
  const ref = useScene(build);
  return (
    <ArchFrame ref={ref} sky={["#0e3f21", "#1b6b3c"]}>
      <Glow className="glow" cx={180} cy={222} r={150} />
      <g className="heart">
        <path d={HEART} fill="#d4a017" />
        <path d={HEART} fill="#f6ecc9" opacity=".9" transform="translate(180 226) scale(.72) translate(-180 -226)" />
        <path d="M120 186C126 174 138 170 150 174" fill="none" stroke="#fffdf5" strokeWidth="5" strokeLinecap="round" />
      </g>
      {LIGHTS.map(([x, y, r]) => <circle key={`${x}-${y}`} className="light" cx={x} cy={y} r={r} fill="#f6ecc9" />)}
    </ArchFrame>
  );
}
