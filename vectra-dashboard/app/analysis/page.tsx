"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Brain, Shield, Clock, Users, AlertTriangle, ArrowUp,
  CheckCircle, XCircle, FileText, Loader2, ArrowLeft,
} from "lucide-react";
import ConfidenceBar from "@/components/ConfidenceBar";
import RiskGauge from "@/components/RiskGauge";
import { fetchTicket, analyzeTicket } from "@/lib/api";
import Link from "next/link";

function AnalysisContent() {
  const searchParams = useSearchParams();
  const ticketId = Number(searchParams.get("ticket"));

  const [ticket, setTicket] = useState<any>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ticketId) { setLoading(false); return; }
    setLoading(true);
    fetchTicket(ticketId)
      .then((data) => {
        if (data.error) setError(data.message);
        else setTicket(data);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [ticketId]);

  const handleAnalyze = async () => {
    if (!ticketId) return;
    setAnalyzing(true);
    setError("");
    try {
      const result = await analyzeTicket(ticketId);
      if (result.error) {
        setError(result.message);
        if (result.ticket) setTicket(result.ticket);
      } else {
        setTicket(result.ticket);
        setAnalysis(result.analysis);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 text-[#00ffaa] animate-spin" />
      </div>
    );
  }

  if (!ticketId) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-white">Ticket Analysis</h1>
        <div className="glass p-12 text-center">
          <Brain className="w-12 h-12 text-[#555] mx-auto mb-4" />
          <p className="text-[#888]">Select a ticket from the Incoming Tickets page to analyze.</p>
          <Link href="/tickets" className="btn-primary inline-block mt-4">
            Go to Tickets
          </Link>
        </div>
      </div>
    );
  }

  const topPredictions = analysis?.top_predictions || [];
  const reasons = analysis?.reason || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Link href="/tickets" className="p-2 glass glass-hover">
          <ArrowLeft className="w-4 h-4 text-[#888]" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Ticket Analysis</h1>
          <p className="text-sm text-[#555]">Ticket #{ticketId}</p>
        </div>
      </div>

      {error && (
        <div className="glass p-4 border border-[rgba(255,51,102,0.3)] bg-[rgba(255,51,102,0.05)]">
          <p className="text-sm text-[#ff3366]">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="glass p-6">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-4 h-4 text-[#00ffaa]" />
              <h3 className="text-sm font-semibold text-white">Ticket Details</h3>
            </div>
            <div className="space-y-3">
              <div>
                <span className="text-[0.65rem] text-[#555] uppercase tracking-wider">Ticket ID</span>
                <p className="text-sm text-[#ccc]">#{ticket.ticket_id}</p>
              </div>
              <div>
                <span className="text-[0.65rem] text-[#555] uppercase tracking-wider">Customer</span>
                <p className="text-sm text-[#ccc]">{ticket.customer_name}</p>
              </div>
              <div>
                <span className="text-[0.65rem] text-[#555] uppercase tracking-wider">Description</span>
                <p className="text-sm text-[#ccc] leading-relaxed mt-1">{ticket.description || ticket.subject}</p>
              </div>
            </div>

            {!analysis && (
              <button
                onClick={handleAnalyze}
                disabled={analyzing}
                className="btn-primary mt-6 flex items-center gap-2"
              >
                {analyzing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Brain className="w-4 h-4" />
                )}
                {analyzing ? "Analyzing..." : "Run Analysis"}
              </button>
            )}
          </div>

          {analysis && (
            <>
              <div className="glass p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Brain className="w-4 h-4 text-[#a855f7]" />
                  <h3 className="text-sm font-semibold text-white">Top Predicted Categories</h3>
                </div>
                <div className="space-y-3">
                  {topPredictions.map((p: any, i: number) => (
                    <ConfidenceBar
                      key={i}
                      label={p.category}
                      value={p.probability * 100}
                      color={i === 0 ? "#00ffaa" : i === 1 ? "#a855f7" : "#ff6b35"}
                    />
                  ))}
                </div>
              </div>

              <div className="glass p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="w-4 h-4 text-[#00ffaa]" />
                  <h3 className="text-sm font-semibold text-white">Business Reasoning</h3>
                </div>
                <ul className="space-y-2">
                  {reasons.map((r: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-[#888]">
                      <span className="text-[#00ffaa] mt-0.5">▸</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>

        <div className="space-y-4">
          {analysis && (
            <>
              <div className="prediction-card text-center">
                <p className="text-[0.65rem] text-[#555] uppercase tracking-wider mb-2">Risk Score</p>
                <RiskGauge score={analysis.risk_score} />
              </div>

              <div className="prediction-card">
                <p className="text-[0.65rem] text-[#555] uppercase tracking-wider mb-2">Predicted Category</p>
                <p className="text-sm font-semibold text-[#00ffaa]">{analysis.category}</p>
              </div>

              <div className="prediction-card">
                <p className="text-[0.65rem] text-[#555] uppercase tracking-wider mb-2">Confidence</p>
                <p className="text-lg font-bold text-[#00ffaa]">{analysis.confidence}%</p>
              </div>

              <div className="prediction-card">
                <p className="text-[0.65rem] text-[#555] uppercase tracking-wider mb-2">Priority</p>
                <span className={`badge badge-${analysis.priority}`}>{analysis.priority}</span>
              </div>

              <div className="prediction-card">
                <p className="text-[0.65rem] text-[#555] uppercase tracking-wider mb-2">Assigned Team</p>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#a855f7]" />
                  <p className="text-sm text-[#ccc]">{analysis.assigned_team}</p>
                </div>
              </div>

              <div className="prediction-card">
                <p className="text-[0.65rem] text-[#555] uppercase tracking-wider mb-2">SLA Window</p>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#ff6b35]" />
                  <p className="text-sm text-[#ccc]">{analysis.sla}</p>
                </div>
              </div>

              <div className="prediction-card">
                <p className="text-[0.65rem] text-[#555] uppercase tracking-wider mb-2">Escalation</p>
                {analysis.escalate ? (
                  <div className="flex items-center gap-2">
                    <ArrowUp className="w-4 h-4 text-[#ff3366]" />
                    <span className="badge badge-escalated">Escalated</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#00ffaa]" />
                    <span className="badge badge-safe">No Escalation</span>
                  </div>
                )}
              </div>
            </>
          )}

          {!analysis && (
            <div className="glass p-6 text-center">
              <Shield className="w-10 h-10 text-[#555] mx-auto mb-3" />
              <p className="text-sm text-[#555]">Click &quot;Run Analysis&quot; to see predictions</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AnalysisPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="w-8 h-8 text-[#00ffaa] animate-spin" />
      </div>
    }>
      <AnalysisContent />
    </Suspense>
  );
}
