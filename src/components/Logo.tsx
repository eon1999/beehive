"use client";

import { ReactNode } from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "default" | "gradient";
  className?: string;
  children?: ReactNode;
  subtitle?: string;
}

/**
 * Beehive logo — hexagonal beehive motif.
 * - "gradient": nested hex with gradient (from layout reference)
 * - "default": solid honey color
 */
export function Logo({ size = "md", variant = "default", className = "", children, subtitle }: LogoProps) {
  const outerSizes = {
    sm: { w: 28, h: 32, inner: 10 },
    md: { w: 38, h: 42, inner: 14 },
    lg: { w: 48, h: 54, inner: 18 },
  };

  const textSizeClasses = {
    sm: "text-[15px]",
    md: "text-[20px]",
    lg: "text-[26px]",
  };

  const s = outerSizes[size];
  const bg = variant === "gradient"
    ? "linear-gradient(140deg, #F5B23D, #E9950C)"
    : "#E9950C";

  return (
    <div className={`flex items-center gap-[11px] ${className}`} aria-hidden={!children}>
      <div
        className="flex-none grid place-items-center relative"
        style={{
          width: s.w,
          height: s.h,
          clipPath: "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)",
          background: bg,
        }}
      >
        {/* Inner nested hexagon */}
        <div
          style={{
            width: s.inner,
            height: s.inner * 1.1,
            clipPath: "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)",
            background: "#fff",
            opacity: 0.9,
          }}
          aria-hidden="true"
        />
      </div>
      {(children || subtitle) && (
        <div>
          {children && (
            <span className={`font-heading font-extrabold text-hive-ink tracking-tight whitespace-nowrap ${textSizeClasses[size]}`}>
              {children}
            </span>
          )}
          {subtitle && (
            <div className="text-[11px] text-hive-muted font-bold mt-[-2px]">{subtitle}</div>
          )}
        </div>
      )}
    </div>
  );
}