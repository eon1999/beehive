"use client";

interface HexAvatarProps {
  name: string;
  color?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: { w: 38, h: 42, fontSize: "12.5px" },
  md: { w: 40, h: 44, fontSize: "13px" },
  lg: { w: 54, h: 60, fontSize: "18px" },
};

function getInitials(name?: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function HexAvatar({ name, color = "#E9950C", size = "md", className = "" }: HexAvatarProps) {
  const s = sizeMap[size];
  return (
    <div
      className={`inline-grid place-items-center font-extrabold text-white flex-shrink-0 ${className}`}
      style={{
        width: s.w,
        height: s.h,
        clipPath: "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)",
        backgroundColor: color,
        fontSize: s.fontSize,
      }}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
}
