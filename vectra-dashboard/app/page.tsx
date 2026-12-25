"use client";

import { useEffect, useState } from "react";
import {
  Ticket,
  AlertTriangle,
  ArrowUp,
  Gauge,
  Brain,
  TrendingUp,
  Users,
  Shield,
} from "lucide-react";
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";
import KPICard from "@/components/KPICard";
import { fetchDashboardStats } from "@/lib/api";

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const CHART_COLORS = [
  "#00ffaa", "#ff6b35", "#a855f7", "#ff3366", "#fbbf24",
  "#06b6d4", "#f472b6", "#34d399", "#818cf8", "#fb923c",
];

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
          <p className="text-sm text-[#555]">Loading metrics...</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="kpi-card h-32 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const categoryData = stats?.category_distribution || {};
  const priorityData = stats?.priority_distribution || {};
  const riskData = stats?.risk_distribution || {};
  const teamData = stats?.team_workload || {};

  const categoryChart = {
    labels: Object.keys(categoryData),
    datasets: [{
      data: Object.values(categoryData),
      backgroundColor: CHART_COLORS,
      borderColor: "transparent",
      borderWidth: 0,
      hoverOffset: 8,
    }],
  };

  const priorityChart = {
    labels: ["High", "Medium", "Low"],
    datasets: [{
      data: [priorityData.high || 0, priorityData.medium || 0, priorityData.low || 0],
      backgroundColor: ["rgba(255,51,102,0.7)", "rgba(255,107,53,0.7)", "rgba(0,255,170,0.7)"],
      borderColor: ["#ff3366", "#ff6b35", "#00ffaa"],
      borderWidth: 1,
      borderRadius: 6,
    }],
  };

  const riskChart = {
    labels: Object.keys(riskData),
    datasets: [{
      data: Object.values(riskData),
      backgroundColor: [
        "rgba(0,255,170,0.6)",
        "rgba(251,191,36,0.6)",
        "rgba(255,107,53,0.6)",
        "rgba(255,51,102,0.6)",
      ],
      borderColor: ["#00ffaa", "#fbbf24", "#ff6b35", "#ff3366"],
      borderWidth: 1,
      borderRadius: 6,
    }],
  };

  const teamChart = {
    labels: Object.keys(teamData),
    datasets: [{
      data: Object.values(teamData),
      backgroundColor: "rgba(0,255,170,0.3)",
      borderColor: "#00ffaa",
      borderWidth: 1,
      borderRadius: 4,
    }],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: { color: "#888", font: { size: 10 }, padding: 12, usePointStyle: true, pointStyleWidth: 8 },
      },
    },
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: "y" as const,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: { grid: { color: "rgba(255,255,255,0.03)" }, ticks: { color: "#555", font: { size: 10 } } },
      y: { grid: { display: false }, ticks: { color: "#888", font: { size: 10 } } },
    },
  };

  const verticalBarOptions = {
    ...barOptions,
    indexAxis: "x" as const,
    scales: {
      x: { grid: { display: false }, ticks: { color: "#888", font: { size: 10 } } },
      y: { grid: { color: "rgba(255,255,255,0.03)" }, ticks: { color: "#555", font: { size: 10 } } },
    },
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
        <p className="text-sm text-[#555]">Real-time ticket intelligence overview</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <KPICard label="Total Tickets" value={stats?.total_tickets?.toLocaleString() || 0} icon={Ticket} color="green" subtitle="All Time" />
        <KPICard label="High Priority" value={stats?.high_priority_tickets?.toLocaleString() || 0} icon={AlertTriangle} color="red" subtitle="Active" />
        <KPICard label="Escalated" value={stats?.escalated_tickets?.toLocaleString() || 0} icon={ArrowUp} color="orange" subtitle="Needs Attention" />
        <KPICard label="Avg Risk Score" value={stats?.avg_risk_score || 0} icon={Gauge} color="purple" subtitle="System Wide" />
        <KPICard label="Avg Confidence" value={`${stats?.avg_confidence || 0}%`} icon={Brain} color="green" subtitle="Model Accuracy" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass p-6 glass-hover">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-[#00ffaa]" />
            <h3 className="text-sm font-semibold text-white">Ticket Categories</h3>
          </div>
          <div className="h-[300px]">
            <Doughnut data={categoryChart} options={doughnutOptions} />
          </div>
        </div>

        <div className="glass p-6 glass-hover">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-[#ff6b35]" />
            <h3 className="text-sm font-semibold text-white">Priority Distribution</h3>
          </div>
          <div className="h-[300px]">
            <Bar data={priorityChart} options={verticalBarOptions} />
          </div>
        </div>

        <div className="glass p-6 glass-hover">
          <div className="flex items-center gap-2 mb-4">
            <Gauge className="w-4 h-4 text-[#a855f7]" />
            <h3 className="text-sm font-semibold text-white">Risk Distribution</h3>
          </div>
          <div className="h-[300px]">
            <Bar data={riskChart} options={verticalBarOptions} />
          </div>
        </div>

        <div className="glass p-6 glass-hover">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-[#00ffaa]" />
            <h3 className="text-sm font-semibold text-white">Team Workload</h3>
          </div>
          <div className="h-[300px]">
            <Bar data={teamChart} options={barOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}
