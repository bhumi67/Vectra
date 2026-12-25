"use client";

interface RiskGaugeProps {
  score: number;
  size?: number;
}

export default function RiskGauge({ score, size = 120 }: RiskGaugeProps) {
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference * 0.75;
  const offset = circumference * 0.125;

  const getColor = (s: number) => {
    if (s >= 80) return "#ff3366";
    if (s >= 50) return "#ff6b35";
    if (s >= 25) return "#fbbf24";
    return "#00ffaa";
  };

  const color = getColor(score);

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} className="-rotate-135">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="8"
          strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
          strokeLinecap="round"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={`${progress} ${circumference - progress}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${color}55)`, transition: "stroke-dasharray 0.8s ease" }}
        />
      </svg>
      <div className="text-center -mt-2">
        <span className="text-2xl font-bold" style={{ color }}>{score}</span>
        <span className="text-xs text-[#555] ml-1">/100</span>
      </div>
    </div>
  );
}
