import { useId, type ReactNode, type Ref } from "react";

const ARCH = "M30 410V196C30 112 112 84 180 18C248 84 330 112 330 196V410Z";

/** Pointed-arch window shared by all seven scenes. `sky` is the vertical gradient behind the scene. */
export function ArchFrame({ ref, sky, children }: { ref: Ref<SVGSVGElement>; sky: readonly [string, string]; children: ReactNode }) {
  const id = useId();
  return (
    <svg ref={ref} aria-hidden viewBox="0 0 360 428" className="block h-auto w-full">
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
        <clipPath id={`${id}c`}><path d={ARCH} /></clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <path d={ARCH} fill={`url(#${id}s)`} />
        {children}
      </g>
      <path d={ARCH} fill="none" stroke="#d4a017" strokeWidth="5" strokeLinejoin="round" />
      <path d={ARCH} fill="none" stroke="#f6ecc9" strokeWidth="1.5" strokeLinejoin="round" transform="translate(180 222) scale(.945 .95) translate(-180 -222)" opacity=".7" />
    </svg>
  );
}

/** Soft light made with a gradient instead of a blur filter, which is far cheaper to animate. */
export function Glow({ cx, cy, r, color = "#f6d77a", className }: { cx: number; cy: number; r: number; color?: string; className?: string }) {
  const id = useId();
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={color} stopOpacity=".85" />
          <stop offset=".5" stopColor={color} stopOpacity=".28" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className={className} cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
    </>
  );
}
