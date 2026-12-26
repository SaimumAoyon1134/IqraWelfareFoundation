import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/utils/cn";

type Variant = "primary" | "gold" | "outline" | "outline-light" | "ghost" | "danger" | "outline-danger";
type Size = "sm" | "md" | "lg";

interface BaseProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  /** Internal route */
  to?: string;
  /** External URL (opens in a new tab) */
  href?: string;
}
export type ButtonProps = BaseProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps>;

const variants: Record<Variant, string> = {
  primary: "bg-forest text-white hover:bg-forest-dark shadow-soft",
  gold: "bg-gold text-ink hover:brightness-95 shadow-soft",
  outline: "border-2 border-forest text-forest hover:bg-forest hover:text-white",
  "outline-light": "border-2 border-white/80 text-white hover:bg-white hover:text-forest",
  ghost: "text-forest hover:bg-forest/8",
  danger: "bg-red-700 text-white hover:bg-red-800 shadow-soft",
  "outline-danger": "border-2 border-red-700 text-red-700 hover:bg-red-700 hover:text-white",
};
const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-sm",
  md: "min-h-12 px-6 text-base",
  lg: "min-h-14 px-8 text-lg",
};

export function Button({ variant = "primary", size = "md", className, children, leftIcon, rightIcon, to, href, ...rest }: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold",
    "transition duration-200 active:scale-[.97] disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );
  const content = (
    <>
      {leftIcon}
      <span>{children}</span>
      {rightIcon}
    </>
  );
  if (to) return <Link to={to} className={classes}>{content}</Link>;
  if (href) return <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>{content}</a>;
  return <button type="button" className={classes} {...rest}>{content}</button>;
}
