"use client";

import type { AriaRole, CSSProperties, MouseEventHandler, ReactNode } from "react";

export type ArchButtonVariant =
  | "cream"
  | "ink"
  | "crimson"
  | "gold"
  | "ghost"
  | "outline-ink";

export type ArchButtonSize = "xs" | "sm" | "md";

type ArchButtonProps = {
  children: ReactNode;
  variant?: ArchButtonVariant;
  size?: ArchButtonSize;
  active?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  type?: "button" | "submit" | "reset";
  title?: string;
  ariaLabel?: string;
  ariaPressed?: boolean;
  ariaExpanded?: boolean;
  ariaSelected?: boolean;
  role?: AriaRole;
  className?: string;
};

const VARIANT_CLASSES: Record<ArchButtonVariant, string> = {
  cream: "border-cream bg-cream text-ink hover:border-crimson hover:text-ivory",
  ink: "border-gold/55 bg-ink/82 text-cream hover:border-gold hover:text-ink",
  crimson: "border-vermilion bg-vermilion text-ivory hover:border-gold hover:text-ivory",
  gold: "border-gold bg-gold text-ink hover:border-ivory hover:text-ivory",
  ghost: "border-cream/35 bg-charcoal/80 text-cream hover:border-gold hover:text-ink",
  "outline-ink": "border-ink bg-cream text-ink hover:border-crimson hover:text-ivory",
};

const WIPE_COLORS: Record<ArchButtonVariant, string> = {
  cream: "#C8281E",
  ink: "#D4AF5A",
  crimson: "#7C1D1A",
  gold: "#C8281E",
  ghost: "#D4AF5A",
  "outline-ink": "#7C1D1A",
};

const SIZE_CLASSES: Record<ArchButtonSize, string> = {
  xs: "px-3 py-1.5 text-[10.5px]",
  sm: "px-4 py-2 text-[11.5px]",
  md: "px-5 py-3 text-xs",
};

export function ArchButton({
  children,
  variant = "ink",
  size = "sm",
  active = false,
  href,
  target,
  rel,
  onClick,
  type = "button",
  title,
  ariaLabel,
  ariaPressed,
  ariaExpanded,
  ariaSelected,
  role,
  className = "",
}: ArchButtonProps) {
  const baseClass = `arch-plate group inline-flex items-center justify-center gap-1.5 border font-mono font-bold tracking-[0.08em] uppercase transition-colors duration-200 ${
    VARIANT_CLASSES[variant]
  } ${SIZE_CLASSES[size]} ${
    active ? "ring-1 ring-gold ring-offset-1 ring-offset-ink" : ""
  } ${className}`;

  const style = {
    "--arch-wipe-bg": WIPE_COLORS[variant],
  } as CSSProperties;

  const corners = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-20 h-1.5 w-1.5 border-t border-l border-gold"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 z-20 h-1.5 w-1.5 border-t border-r border-gold"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 z-20 h-1.5 w-1.5 border-b border-l border-gold"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 z-20 h-1.5 w-1.5 border-r border-b border-gold"
      />
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        onClick={onClick as MouseEventHandler<HTMLAnchorElement> | undefined}
        title={title}
        aria-label={ariaLabel}
        style={style}
        className={baseClass}
      >
        {corners}
        <span className="relative z-10 inline-flex items-center gap-1.5">
          {children}
        </span>
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick as MouseEventHandler<HTMLButtonElement> | undefined}
      title={title}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      aria-expanded={ariaExpanded}
      aria-selected={ariaSelected}
      role={role}
      style={style}
      className={baseClass}
    >
      {corners}
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {children}
      </span>
    </button>
  );
}
