"use client";

import { useEffect, useState } from "react";
import {
  BarChart3, Award, Calendar, TrendingUp, CheckCircle,
  AlertTriangle, Target, Fingerprint,
} from "lucide-react";
import { fetchModelPerformance } from "@/lib/api";

export default function PerformancePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeMatrix, setActiveMatrix] = useState(0);

  useEffect(() => {
    fetchModelPerformance()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-white">Model Performance</h1>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="kpi-card h-28 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const models = data?.models || [];
  const matrices = data?.confusion_matrices || [];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Model Performance</h1>
        <p className="text-sm text-[#555]">Evaluation metrics for category prediction models</p>
      </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="kpi-card">
            <div className="flex items-center gap-2 mb-3">
              <Award className="w-5 h-5 text-[#00ffaa]" />
            <span className="text-[0.65rem] text-[#555] uppercase tracking-wider">Best Model</span>
          </div>
          <p className="text-lg font-bold text-[#00ffaa]">{data?.best_model}</p>
          <p className="text-xs text-[#555] mt-1">F1: {data?.best_f1}%</p>
        </div>

        <div className="kpi-card">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-5 h-5 text-[#a855f7]" />
            <span className="text-[0.65rem] text-[#555] uppercase tracking-wider">Last Trained</span>
          </div>
          <p className="text-sm font-medium text-[#ccc]">{data?.last_training_date}</p>
        </div>

        <div className="kpi-card">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-5 h-5 text-[#ff6b35]" />
            <span className="text-[0.65rem] text-[#555] uppercase tracking-wider">Models Compared</span>
          </div>
          <p className="text-2xl font-bold text-[#ff6b35]">{models.length}</p>
        </div>

        <div className="kpi-card">
          <div className="flex items-center gap-2 mb-3">
            <Fingerprint className="w-5 h-5 text-[#a855f7]" />
            <span className="text-[0.65rem] text-[#555] uppercase tracking-wider">Categories</span>
          </div>
          <p className="text-2xl font-bold text-[#a855f7]">10</p>
        </div>
      </div>

      <div className="glass p-6">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-4 h-4 text-[#00ffaa]" />
          <h3 className="text-sm font-semibold text-white">Model Comparison</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.06)]">
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#555] uppercase">Model</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-[#555] uppercase">Accuracy</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-[#555] uppercase">Precision</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-[#555] uppercase">Recall</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-[#555] uppercase">F1 Score</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-[#555] uppercase">Status</th>
              </tr>
            </thead>
            <tbody>
              {models.map((m: any, i: number) => (
                <tr key={i} className="table-row">
                  <td className="px-4 py-3">
                    <span className="text-sm font-medium text-[#ccc]">{m.name}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <MetricBar value={m.accuracy} color="#00ffaa" />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <MetricBar value={m.precision} color="#a855f7" />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <MetricBar value={m.recall} color="#ff6b35" />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <MetricBar value={m.f1} color={m.name === data?.best_model ? "#00ffaa" : "#888"} />
                  </td>
                  <td className="px-4 py-3 text-center">
                    {m.name === data?.best_model ? (
                      <span className="badge badge-low flex items-center gap-1 w-fit mx-auto">
                        <CheckCircle className="w-3 h-3" /> Best
                      </span>
                    ) : (
                      <span className="text-xs text-[#555]">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {matrices.length > 0 && (
        <div className="glass p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-[#ff6b35]" />
            <h3 className="text-sm font-semibold text-white">Confusion Matrices</h3>
          </div>

          <div className="flex gap-2 mb-4">
            {matrices.map((m: any, i: number) => (
              <button
                key={i}
                onClick={() => setActiveMatrix(i)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeMatrix === i
                    ? "bg-[rgba(0,255,170,0.15)] text-[#00ffaa] border border-[rgba(0,255,170,0.3)]"
                    : "bg-[rgba(255,255,255,0.03)] text-[#555] border border-[rgba(255,255,255,0.06)] hover:text-[#888]"
                }`}
              >
                {m.model}
              </button>
            ))}
          </div>

          <div className="flex justify-center p-4 bg-[rgba(0,0,0,0.2)] rounded-xl">
            <img
              src={`http://localhost:8000/api/model-performance/confusion-matrix/${matrices[activeMatrix]?.filename}`}
              alt={`${matrices[activeMatrix]?.model} confusion matrix`}
              className="max-w-full max-h-[400px] object-contain"
            />
          </div>
        </div>
      )}

      {data?.classification_report?.per_class && (
        <div className="glass p-6">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-4 h-4 text-[#a855f7]" />
            <h3 className="text-sm font-semibold text-white">Classification Report — {data?.best_model}</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[rgba(255,255,255,0.06)]">
                  <th className="text-left px-4 py-2 text-xs font-semibold text-[#555] uppercase">Class</th>
                  <th className="text-center px-4 py-2 text-xs font-semibold text-[#555] uppercase">Precision</th>
                  <th className="text-center px-4 py-2 text-xs font-semibold text-[#555] uppercase">Recall</th>
                  <th className="text-center px-4 py-2 text-xs font-semibold text-[#555] uppercase">F1 Score</th>
                  <th className="text-center px-4 py-2 text-xs font-semibold text-[#555] uppercase">Support</th>
                </tr>
              </thead>
              <tbody>
                {data.classification_report.per_class.map((row: any) => (
                  <tr key={row.class} className="table-row">
                    <td className="px-4 py-2 text-xs text-[#ccc]">{row.class}</td>
                    <td className="px-4 py-2 text-center">
                      <span className="text-xs font-mono text-[#00ffaa]">{row.precision}%</span>
                    </td>
                    <td className="px-4 py-2 text-center">
                      <span className="text-xs font-mono text-[#a855f7]">{row.recall}%</span>
                    </td>
                    <td className="px-4 py-2 text-center">
                      <span className="text-xs font-mono text-[#ff6b35]">{row.f1}%</span>
                    </td>
                    <td className="px-4 py-2 text-center">
                      <span className="text-xs font-mono text-[#888]">{row.support}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                {["weighted avg", "macro avg"].map((key) => {
                  const s = data.classification_report.summary?.[key];
                  if (!s) return null;
                  return (
                    <tr key={key} className="border-t border-[rgba(255,255,255,0.08)] table-row">
                      <td className="px-4 py-2 text-xs font-semibold text-[#ccc] uppercase">{key}</td>
                      <td className="px-4 py-2 text-center">
                        <span className="text-xs font-mono font-semibold text-[#00ffaa]">{s.precision}%</span>
                      </td>
                      <td className="px-4 py-2 text-center">
                        <span className="text-xs font-mono font-semibold text-[#a855f7]">{s.recall}%</span>
                      </td>
                      <td className="px-4 py-2 text-center">
                        <span className="text-xs font-mono font-semibold text-[#ff6b35]">{s.f1}%</span>
                      </td>
                      <td className="px-4 py-2 text-center">
                        <span className="text-xs font-mono text-[#888]">{s.support}</span>
                      </td>
                    </tr>
                  );
                })}
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function MetricBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-2 justify-center">
      <div className="w-20 h-2 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
      <span className="text-xs font-mono" style={{ color }}>{value}%</span>
    </div>
  );
}
