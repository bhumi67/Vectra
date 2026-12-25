"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Filter, ChevronLeft, ChevronRight, Ticket } from "lucide-react";
import { fetchTickets } from "@/lib/api";

export default function TicketsPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const data = await fetchTickets({ search, priority, category, page, page_size: 50 });
      setTickets(data.tickets);
      setTotalPages(data.total_pages);
      setTotal(data.total);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [page, search, priority, category]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadTickets();
  };

  const getPriorityBadge = (p: string) => {
    const cls = p === "high" ? "badge-high" : p === "medium" ? "badge-medium" : "badge-low";
    return <span className={`badge ${cls}`}>{p}</span>;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Incoming Tickets</h1>
        <p className="text-sm text-[#555]">Browse and analyze support tickets from the dataset</p>
      </div>

      <div className="glass p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <form onSubmit={handleSearch} className="flex-1 min-w-[300px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555]" />
              <input
                type="text"
                placeholder="Search tickets..."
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
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
            className="px-3 py-2.5 bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.06)] rounded-xl text-sm text-[#888] focus:outline-none focus:border-[rgba(0,255,170,0.3)] appearance-none cursor-pointer"
          >
            <option value="">All Categories</option>
            <option value="Technical Support">Technical Support</option>
            <option value="Product Support">Product Support</option>
            <option value="Customer Service">Customer Service</option>
            <option value="IT Support">IT Support</option>
            <option value="Billing and Payments">Billing and Payments</option>
            <option value="Returns and Exchanges">Returns and Exchanges</option>
            <option value="Service Outages and Maintenance">Service Outages</option>
            <option value="Sales and Pre-Sales">Sales</option>
            <option value="Human Resources">HR</option>
            <option value="General Inquiry">General Inquiry</option>
          </select>
        </div>
      </div>

      <div className="glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(255,255,255,0.06)]">
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#555] uppercase tracking-wider">ID</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#555] uppercase tracking-wider">Subject</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#555] uppercase tracking-wider">Category</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#555] uppercase tracking-wider">Priority</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-[#555] uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(10)].map((_, i) => (
                  <tr key={i} className="table-row">
                    <td colSpan={5} className="px-4 py-4">
                      <div className="h-4 bg-[rgba(255,255,255,0.03)] rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-[#555]">
                    No tickets found
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr key={t.ticket_id} className="table-row">
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono text-[#555]">#{t.ticket_id}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-[#ccc] line-clamp-1 max-w-[400px] block">{t.subject}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-[#888]">{t.category}</span>
                    </td>
                    <td className="px-4 py-3">{getPriorityBadge(t.priority)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => router.push(`/analysis?ticket=${t.ticket_id}`)}
                        className="btn-analyze"
                      >
                        Analyze
                      </button>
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
          Showing {tickets.length} of {total.toLocaleString()} tickets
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
