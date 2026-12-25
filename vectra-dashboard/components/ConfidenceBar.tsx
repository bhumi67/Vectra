"use client";

interface ConfidenceBarProps {
  label: string;
  value: number;
  color?: string;
  showValue?: boolean;
}

export default function ConfidenceBar({ label, value, color = "#00ffaa", showValue = true }: ConfidenceBarProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-[#888] truncate max-w-[200px]">{label}</span>
        {showValue && (
          <span className="text-xs font-mono font-medium" style={{ color }}>
            {value.toFixed(1)}%
          </span>
        )}
      </div>
      <div className="confidence-bar">
        <div
          className="confidence-bar-fill"
          style={{
            width: `${Math.min(value, 100)}%`,
            background: `linear-gradient(90deg, ${color}33, ${color})`,
          }}
        />
      </div>
    </div>
  );
}
