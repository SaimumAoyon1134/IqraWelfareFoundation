import { ArchFrame, Glow } from "./ArchFrame";
import { useScene, type SceneBuilder } from "./useScene";

const BEADS = Array.from({ length: 8 }, (_, i) => i * 45);

const build: SceneBuilder = (tl, q) => {
  tl.from(q(".core"), { scale: 0, transformOrigin: "50% 50%", duration: 1, ease: "back.out(1.4)" })
    .from(q(".arc"), { strokeDashoffset: 1, opacity: 0, duration: 1.4, ease: "power2.inOut" }, "<0.4")
    .from(q(".tip"), { opacity: 0, duration: 0.4 }, ">-0.3")
    .from(q(".ring"), { scale: 0.5, opacity: 0, transformOrigin: "50% 50%", duration: 1.2, ease: "power2.out", stagger: 0.2 }, "<-0.4")
    .from(q(".bead"), { opacity: 0, duration: 0.4, stagger: 0.08 }, "<0.3")
    .addLabel("ambient")
    .fromTo(q(".cycle"), { rotation: 0, svgOrigin: "180 226" }, { rotation: 360, svgOrigin: "180 226", duration: 9, ease: "sine.inOut", immediateRender: false }, "ambient")
    .fromTo(q(".wave"), { scale: 0.45, opacity: 0.7, transformOrigin: "50% 50%" }, { scale: 1.25, opacity: 0, duration: 3.4, ease: "sine.out", stagger: 1.6, repeat: 1, immediateRender: false }, "ambient");
};

export function RingsScene() {
  const ref = useScene(build);
  return (
    <ArchFrame ref={ref} sky={["#17603a", "#0b301a"]}>
      <Glow cx={180} cy={226} r={150} />
      <g fill="none" stroke="#f6ecc9">
        {[0, 1].map((i) => <circle key={i} className="wave" cx="180" cy="226" r="118" strokeWidth="3" opacity="0" />)}
        <circle className="ring" cx="180" cy="226" r="112" strokeWidth="1.5" opacity=".5" />
        <circle className="ring" cx="180" cy="226" r="132" strokeWidth="1" opacity=".28" />
      </g>
      <g className="cycle">
        {[0, 180].map((a) => (
          <g key={a} transform={`rotate(${a} 180 226)`}>
            <path className="arc" d="M103 212A78 78 0 0 1 246 184" fill="none" stroke="#d4a017" strokeWidth="9" strokeLinecap="round" pathLength={1} strokeDasharray="1" />
            <path className="tip" d="M262 208L230 190L258 168Z" fill="#d4a017" />
          </g>
        ))}
        {BEADS.map((a) => <circle key={a} className="bead" cx="180" cy="114" r={a % 90 ? 3.5 : 5.5} fill="#f6ecc9" transform={`rotate(${a} 180 226)`} />)}
      </g>
      <g className="core">
        <g fill="#f6ecc9">
          <rect x="148" y="194" width="64" height="64" rx="4" />
          <rect x="148" y="194" width="64" height="64" rx="4" transform="rotate(45 180 226)" />
        </g>
        <path d="M180 250C152 231 148 217 153 207C158 197 173 197 180 210C187 197 202 197 207 207C212 217 208 231 180 250Z" fill="#14532d" />
      </g>
    </ArchFrame>
  );
}
