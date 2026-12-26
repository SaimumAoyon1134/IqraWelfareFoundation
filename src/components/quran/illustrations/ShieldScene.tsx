import { ArchFrame, Glow } from "./ArchFrame";
import { useScene, type SceneBuilder } from "./useScene";

const SHIELD = "M180 118C204 138 236 148 264 148V222C264 276 226 312 180 334C134 312 96 276 96 222V148C124 148 156 138 180 118Z";
const about = (s: number) => `translate(180 226) scale(${s}) translate(-180 -226)`;

const build: SceneBuilder = (tl, q) => {
  tl.from(q(".sprout"), { scale: 0, transformOrigin: "50% 100%", duration: 0.9, ease: "back.out(1.3)" })
    .from(q(".body"), { opacity: 0, duration: 1, ease: "power1.out" }, "<0.4")
    .from(q(".edge"), { strokeDashoffset: 1, duration: 1.8, ease: "power2.inOut" }, "<")
    .from(q(".glow"), { opacity: 0, duration: 1.2 }, "<0.8")
    .from(q(".aura"), { opacity: 0, scale: 0.88, transformOrigin: "50% 50%", duration: 0.9, ease: "power2.out", stagger: 0.2 }, "<0.2")
    .addLabel("ambient")
    .to(q(".glow"), { opacity: 0.5, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: 3 }, "ambient")
    .to(q(".aura"), { scale: 1.05, transformOrigin: "50% 50%", duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: 3, stagger: 0.18 }, "ambient");
};

export function ShieldScene() {
  const ref = useScene(build);
  return (
    <ArchFrame ref={ref} sky={["#12492a", "#0b301a"]}>
      <Glow className="glow" cx={180} cy={226} r={175} color="#f6ecc9" />
      <g fill="none" stroke="#f6ecc9">
        <g transform={about(1.17)}><path className="aura" d={SHIELD} strokeWidth="2" opacity=".55" /></g>
        <g transform={about(1.34)}><path className="aura" d={SHIELD} strokeWidth="1.5" opacity=".28" /></g>
      </g>
      <path className="body" d={SHIELD} fill="#fafaf7" />
      <path className="body" d="M180 118C204 138 236 148 264 148V222C264 276 226 312 180 334Z" fill="#f6ecc9" />
      <path className="edge" d={SHIELD} fill="none" stroke="#d4a017" strokeWidth="7" strokeLinejoin="round" pathLength={1} strokeDasharray="1" />
      <g className="sprout">
        <path d="M180 276V212" stroke="#14532d" strokeWidth="6" strokeLinecap="round" />
        <path d="M180 232C146 232 134 212 134 190C164 190 180 206 180 232Z" fill="#16a34a" />
        <path d="M180 216C180 188 198 174 226 174C226 200 210 216 180 216Z" fill="#14532d" />
      </g>
    </ArchFrame>
  );
}
