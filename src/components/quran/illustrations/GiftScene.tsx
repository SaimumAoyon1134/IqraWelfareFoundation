import { ArchFrame, Glow } from "./ArchFrame";
import { useScene, type SceneBuilder } from "./useScene";

const build: SceneBuilder = (tl, q) => {
  tl.from(q(".hands"), { y: 70, opacity: 0, duration: 1.2, ease: "power3.out" })
    .from(q(".gift"), { y: 50, opacity: 0, duration: 1.2, ease: "power3.out" }, "<0.5")
    .from(q(".glow"), { opacity: 0, duration: 1.2 }, "<0.3")
    .from(q(".spark"), { scale: 0, transformOrigin: "50% 50%", duration: 0.6, ease: "back.out(2)", stagger: 0.1 }, "<0.4")
    .addLabel("ambient")
    .to(q(".gift"), { y: -14, duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: 3 }, "ambient")
    .to(q(".hands"), { y: -4, duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: 3 }, "ambient")
    .to(q(".spark"), { opacity: 0.35, duration: 0.85, ease: "sine.inOut", yoyo: true, repeat: 3, stagger: 0.2 }, "ambient");
};

/** One cupped hand; the other is its mirror image. */
function Hand() {
  return (
    <>
      <path d="M176 428V372C150 366 120 352 102 326L66 270C58 256 74 244 85 256L112 286L92 238C87 223 106 215 113 229L140 280C152 296 170 306 176 330Z" fill="#f0c9a0" stroke="#b98350" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M112 286L128 306M140 280C146 292 152 300 158 306" fill="none" stroke="#b98350" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M180 366C156 364 134 356 116 342L92 428H180Z" fill="#14532d" />
      <path d="M180 366C156 364 134 356 116 342L112 356C132 370 156 378 180 380Z" fill="#d4a017" />
    </>
  );
}

export function GiftScene() {
  const ref = useScene(build);
  return (
    <ArchFrame ref={ref} sky={["#fffdf5", "#dcebdf"]}>
      <Glow className="glow" cx={180} cy={214} r={145} />
      <g className="gift">
        <rect x="136" y="204" width="88" height="68" rx="5" fill="#1b6b3c" />
        <rect x="128" y="186" width="104" height="24" rx="5" fill="#14532d" />
        <path d="M171 186H189V272H171Z" fill="#d4a017" />
        <path d="M180 186C150 186 134 172 142 158C152 144 176 158 180 186ZM180 186C210 186 226 172 218 158C208 144 184 158 180 186Z" fill="none" stroke="#d4a017" strokeWidth="8" strokeLinejoin="round" />
      </g>
      <g className="hands"><Hand /><g transform="translate(360 0) scale(-1 1)"><Hand /></g></g>
      {[[84, 190], [276, 196], [120, 128], [240, 124]].map(([x, y]) => (
        <path key={x} className="spark" d={`M${x} ${y! - 10}l3 7l7 3l-7 3l-3 7l-3-7l-7-3l7-3Z`} fill="#d4a017" />
      ))}
    </ArchFrame>
  );
}
