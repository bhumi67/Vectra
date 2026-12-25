"use client";

import { useEffect, useState } from "react";
import { Search, History, Trash2, ChevronLeft, ChevronRight, ArrowUp } from "lucide-react";
import { fetchPredictions } from "@/lib/api";

export default function HistoryPage() {
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [escalated, setEscalated] = useState<boolean | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const loadPredictions = async () => {
    setLoading(true);
    try {
      const data = await fetchPredictions({ search, category, priority, escalated, page, page_size: 50 });
      setPredictions(data.predictions);
      setTotalPages(data.total_pages);
      setTotal(data.total);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPredictions();
  }, [page, search, category, priority, escalated]);

  const getPriorityBadge = (p: string) => {
    const cls = p === "high" ? "badge-high" : p === "medium" ? "badge-medium" : "badge-low";
    return <span className={`badge ${cls}`}>{p}</span>;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Prediction History</h1>
          <p className="text-sm text-[#555]">All previous ticket analyses ({total.toLocaleString()} records)</p>
        </div>
      </div>

      <div className="glass p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <form onSubmit={(e) => { e.preventDefault(); setPage(1); loadPredictions(); }} className="flex-1 min-w-[250px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555]" />
              <input
                type="text"
                placeholder="Search predictions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.06)] rounded-xl text-sm text-white placeholder-[#555] focus:outline-none focus:border-[rgba(0,255,170,0.3)] transition-colors"
              />
            </div>
          </form>

          <select
            value={priority}
            onChange={(e) => { setPriority(e.target.value); setPage(1); }}
            className="px-3 py-2.5 bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.06)] rounded-xl text-sm text-[#888] focus:outline-none focus:border-[rgba(0,255,170,0.3)] appearance-none cursor-pointer"
          >
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={escalated === undefined ? "" : String(escalated)}
            onChange={(e) => {
              const v = e.target.value;
              setEscalated(v === "" ? undefined : v === "true");
              setPage(1);
            }}
            className="px-3 py-2.5 bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.06)] rounded-xl text-sm text-[#888] focus:outline-none focus:border-[rgba(0,255,170,0.3)] appearance-none cursor-pointer"
          >
            <option value="">All Status</option>
            <option value="true">Escalated</option>
            <option value="false">Not Escalated</option>
          </select>
        </div>
      </div>

      <div className="glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.06)]">
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#555] uppercase">Time</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#555] uppercase">Ticket</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#555] uppercase">Category</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-[#555] uppercase">Confidence</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#555] uppercase">Priority</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#555] uppercase">Team</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-[#555] uppercase">Risk</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-[#555] uppercase">Escalated</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="table-row">
                    <td colSpan={8} className="px-4 py-4">
                      <div className="h-4 bg-[rgba(255,255,255,0.03)] rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : predictions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <History className="w-10 h-10 text-[#333] mx-auto mb-3" />
                    <p className="text-sm text-[#555]">No predictions yet. Analyze some tickets first!</p>
                  </td>
                </tr>
              ) : (
                predictions.map((p, i) => (
                  <tr key={i} className="table-row">
                    <td className="px-4 py-3">
                      <span className="text-xs text-[#555] font-mono">
                        {p.timestamp ? new Date(p.timestamp).toISOString().replace("T", " ").slice(0, 19) : "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-[#ccc] line-clamp-1 max-w-[200px] block">{p.text}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-[#888]">{p.predicted_category}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs font-mono text-[#00ffaa]">{p.confidence}%</span>
                    </td>
                    <td className="px-4 py-3">{getPriorityBadge(p.priority)}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-[#888]">{p.assigned_team}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs font-mono ${
                        p.risk_score >= 80 ? "text-[#ff3366]" : p.risk_score >= 50 ? "text-[#ff6b35]" : "text-[#00ffaa]"
                      }`}>
                        {p.risk_score}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {p.escalated ? (
                        <span className="badge badge-escalated flex items-center gap-1 w-fit mx-auto">
                          <ArrowUp className="w-3 h-3" /> Yes
                        </span>
                      ) : (
                        <span className="text-xs text-[#555]">No</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs text-[#555]">
          {total} prediction{total !== 1 ? "s" : ""} recorded
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="p-2 glass glass-hover disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4 text-[#888]" />
          </button>
          <span className="text-xs text-[#888] px-3">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="p-2 glass glass-hover disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4 text-[#888]" />
          </button>
        </div>
      </div>
    </div>
  );
}
