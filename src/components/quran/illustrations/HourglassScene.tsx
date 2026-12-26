import { useId } from "react";
import { ArchFrame, Glow } from "./ArchFrame";
import { useScene, type SceneBuilder } from "./useScene";

const TOP = "M118 136H242C242 186 212 206 186 230H174C148 206 118 186 118 136Z";
const BOTTOM = "M174 230H186C212 254 242 274 242 324H118C118 274 148 254 174 230Z";

const build: SceneBuilder = (tl, q) => {
  tl.from(q(".glass"), { opacity: 0, y: 24, duration: 1, ease: "power3.out" })
    .from(q(".stream"), { scaleY: 0, transformOrigin: "50% 0%", duration: 0.5, ease: "none" })
    .from(q(".upper"), { y: -26, duration: 5, ease: "none" }, "<")
    .from(q(".lower"), { y: 30, duration: 5, ease: "none" }, "<")
    .from(q(".stream"), { strokeDashoffset: 60, duration: 5, ease: "none" }, "<")
    .addLabel("ambient")
    .fromTo(q(".stream"), { strokeDashoffset: 60 }, { strokeDashoffset: 0, duration: 5, ease: "none", immediateRender: false }, "ambient")
    .to(q(".glow"), { opacity: 0.55, duration: 1.25, ease: "sine.inOut", yoyo: true, repeat: 3 }, "ambient");
};

export function HourglassScene() {
  const ref = useScene(build);
  const id = useId();
  return (
    <ArchFrame ref={ref} sky={["#fffdf5", "#efe0b0"]}>
      <defs>
        <clipPath id={`${id}t`}><path d={TOP} /></clipPath>
        <clipPath id={`${id}b`}><path d={BOTTOM} /></clipPath>
      </defs>
      <Glow className="glow" cx={180} cy={230} r={150} />
      <g className="glass">
        <path d={TOP} fill="#ffffff" opacity=".75" />
        <path d={BOTTOM} fill="#ffffff" opacity=".75" />
        <g clipPath={`url(#${id}t)`}><path className="upper" d="M110 178Q180 192 250 178V270H110Z" fill="#d4a017" /></g>
        <g clipPath={`url(#${id}b)`}><path className="lower" d="M110 316Q150 306 180 276Q210 306 250 316V380H110Z" fill="#d4a017" /></g>
        <path className="stream" d="M180 226V284" stroke="#d4a017" strokeWidth="4" strokeDasharray="8 4" />
        <g fill="none" stroke="#14532d" strokeWidth="5" strokeLinejoin="round"><path d={TOP} /><path d={BOTTOM} /></g>
        <path d="M134 150C136 172 146 186 158 198" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity=".8" />
        <g fill="#14532d">
          <rect x="98" y="118" width="164" height="18" rx="9" />
          <rect x="98" y="324" width="164" height="18" rx="9" />
        </g>
        <path d="M106 136V324M254 136V324" stroke="#d4a017" strokeWidth="5" />
      </g>
      <path d="M0 384C90 368 230 392 360 374V428H0Z" fill="#14532d" />
    </ArchFrame>
  );
}
