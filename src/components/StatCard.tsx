"use client";

interface StatCardProps {
  label: string;
  value: string;
  color?: string;
  sub: string;
  accent?: boolean;
}

export function StatCard({ label, value, color, sub, accent = false }: StatCardProps) {
  if (accent) {
    return (
      <div className="relative overflow-hidden" style={{ background: "linear-gradient(140deg, #FDF3DE, #FBE9C9)", border: "1px solid #F1DCAF", borderRadius: 16, padding: "16px 18px" }}>
        <div
          className="absolute opacity-10"
          style={{
            width: 90, height: 100,
            clipPath: "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)",
            background: "#E9950C", top: -30, right: -14,
          }}
        />
        <div className="relative">
          <p className="text-[12.5px] font-bold" style={{ color: "#B07308" }}>{label}</p>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="font-extrabold text-[30px] font-heading" style={{ color: "#B07308" }}>{value}</span>
          </div>
          <p className="text-[12px] font-extrabold mt-1.5" style={{ color: "#B07308" }}>{sub}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-[16px]">
      <p className="text-[12.5px] font-bold text-hive-muted">{label}</p>
      <div className="flex items-baseline gap-1 mt-2">
        <span
          className="font-extrabold text-[30px] font-heading"
          style={{ color: color || "#2A2620" }}
        >
          {value}
        </span>
      </div>
      <p className="text-[12px] font-extrabold mt-1.5 text-hive-sage">{sub}</p>
    </div>
  );
}
