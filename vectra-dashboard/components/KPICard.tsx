"use client";

import { LucideIcon } from "lucide-react";

interface KPICardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color?: "green" | "orange" | "red" | "purple";
  subtitle?: string;
}

const colorMap = {
  green: {
    iconBg: "from-[rgba(0,255,170,0.15)] to-[rgba(0,255,170,0.03)]",
    iconBorder: "rgba(0,255,170,0.2)",
    iconColor: "#00ffaa",
    valueColor: "#00ffaa",
  },
  orange: {
    iconBg: "from-[rgba(255,107,53,0.15)] to-[rgba(255,107,53,0.03)]",
    iconBorder: "rgba(255,107,53,0.2)",
    iconColor: "#ff6b35",
    valueColor: "#ff6b35",
  },
  red: {
    iconBg: "from-[rgba(255,51,102,0.15)] to-[rgba(255,51,102,0.03)]",
    iconBorder: "rgba(255,51,102,0.2)",
    iconColor: "#ff3366",
    valueColor: "#ff3366",
  },
  purple: {
    iconBg: "from-[rgba(168,85,247,0.15)] to-[rgba(168,85,247,0.03)]",
    iconBorder: "rgba(168,85,247,0.2)",
    iconColor: "#a855f7",
    valueColor: "#a855f7",
  },
};

export default function KPICard({ label, value, icon: Icon, color = "green", subtitle }: KPICardProps) {
  const c = colorMap[color];

  return (
    <div className="kpi-card animate-fade-in">
      <div className="flex items-start justify-between mb-4">
        <div
          className={`w-11 h-11 rounded-xl bg-gradient-to-br ${c.iconBg} flex items-center justify-center border`}
          style={{ borderColor: c.iconBorder }}
        >
          <Icon className="w-5 h-5" style={{ color: c.iconColor }} />
        </div>
        {subtitle && (
          <span className="text-[0.65rem] text-[#555] uppercase tracking-wider">{subtitle}</span>
        )}
      </div>
      <p className="text-[0.75rem] text-[#888] mb-1 uppercase tracking-wider">{label}</p>
      <p className="text-2xl font-bold" style={{ color: c.valueColor }}>
        {value}
      </p>
    </div>
  );
}
