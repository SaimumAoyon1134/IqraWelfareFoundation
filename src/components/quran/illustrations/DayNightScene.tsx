import { useId } from "react";
import { ArchFrame, Glow } from "./ArchFrame";
import { useScene, type SceneBuilder } from "./useScene";

const RAYS = Array.from({ length: 12 }, (_, i) => i * 30);
const STARS = [[214, 108, 2.5], [286, 178, 2], [96, 214, 2], [300, 232, 2.5], [230, 238, 2], [196, 72, 2]] as const;

/** Day, then night, then the resting picture that shows both. */
const build: SceneBuilder = (tl, q) => {
  tl.addLabel("ambient")
    .fromTo(q(".day"), { opacity: 1 }, { opacity: 0, duration: 2.2, ease: "sine.inOut", immediateRender: true }, "ambient+=1.4")
    .fromTo(q(".sun"), { x: 64, y: -20 }, { x: -30, y: 260, duration: 2.6, ease: "sine.in", immediateRender: true }, "ambient+=1")
    .fromTo(q(".moon"), { x: 20, y: 190 }, { x: -64, y: -20, duration: 2.6, ease: "sine.out", immediateRender: true }, "ambient+=2.4")
    .fromTo(q(".night"), { opacity: 0 }, { opacity: 1, duration: 2.2, ease: "sine.inOut", immediateRender: true }, "ambient+=1.4")
    .fromTo(q(".star"), { opacity: 0 }, { opacity: 1, duration: 0.8, stagger: 0.12, immediateRender: true }, "ambient+=3")
    .to(q(".night"), { opacity: 0, duration: 2, ease: "sine.inOut" }, "ambient+=6")
    .to(q(".sun, .moon"), { x: 0, y: 0, duration: 2, ease: "sine.inOut" }, "ambient+=6");
};

export function DayNightScene() {
  const ref = useScene(build);
  const id = useId();
  return (
    <ArchFrame ref={ref} sky={["#fdf6dd", "#f6ecc9"]}>
      <defs>
        <linearGradient id={id}>
          <stop offset=".38" stopColor="#0e3f21" stopOpacity="0" />
          <stop offset=".62" stopColor="#0e3f21" />
        </linearGradient>
      </defs>
      <rect width="360" height="428" fill={`url(#${id})`} />
      <rect className="day" width="360" height="428" fill="#fbf0cb" opacity="0" />
      <rect className="night" width="360" height="428" fill="#0b301a" opacity="0" />
      {STARS.map(([x, y, r]) => <circle key={`${x}-${y}`} className="star" cx={x} cy={y} r={r} fill="#f6ecc9" />)}
      <g className="sun">
        <Glow cx={112} cy={188} r={72} />
        <circle cx="112" cy="188" r="25" fill="#d4a017" />
        <g stroke="#d4a017" strokeWidth="4" strokeLinecap="round">
          {RAYS.map((a) => <path key={a} d="M112 153V144" transform={`rotate(${a} 112 188)`} />)}
        </g>
      </g>
      <g className="moon">
        <Glow cx={250} cy={188} r={64} color="#f6ecc9" />
        <path d="M262 160A30 30 0 1 0 278 204A25 25 0 1 1 262 160Z" fill="#f6ecc9" />
      </g>
      <g fill="#14532d">
        <path d="M0 372C60 356 120 362 180 362S300 354 360 372V428H0Z" />
        <path d="M128 366V318H232V366Z" />
        <path d="M138 320C134 288 160 280 180 258C200 280 226 288 222 320Z" />
        <path d="M180 262V244" stroke="#d4a017" strokeWidth="3" />
        <path d="M94 368V280L103 264L112 280V368ZM248 368V280L257 264L266 280V368Z" />
      </g>
      <path d="M168 366V340C168 332 176 330 180 324C184 330 192 332 192 340V366Z" fill="#f6d77a" />
    </ArchFrame>
  );
}
