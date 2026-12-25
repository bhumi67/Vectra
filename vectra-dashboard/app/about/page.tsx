"use client";

import {
  GitBranch, Database, Brain, Layers, Cpu,
  Shield, Workflow, FileText, Zap,
  ArrowRight, ArrowDown,
} from "lucide-react";

const pipeline = [
  { step: "1", title: "Data Collection", desc: "Raw ticket dataset (28K+ tickets)", icon: Database, color: "#00ffaa" },
  { step: "2", title: "Preprocessing", desc: "Text cleaning, lemmatization", icon: FileText, color: "#a855f7" },
  { step: "3", title: "Feature Engineering", desc: "TF-IDF vectorization (10K features)", icon: Cpu, color: "#ff6b35" },
  { step: "4", title: "Model Training", desc: "LR, SVM, Random Forest", icon: Brain, color: "#ff3366" },
  { step: "5", title: "Routing Engine", desc: "Category → Team + SLA mapping", icon: Workflow, color: "#00ffaa" },
  { step: "6", title: "Dashboard", desc: "Vectra operations UI", icon: Shield, color: "#a855f7" },
];

const models = [
  { name: "Logistic Regression", desc: "Linear classifier. Fast, interpretable baseline.", accuracy: "51.0%" },
  { name: "Linear SVM", desc: "Support Vector Machine. Good for high-dimensional text data.", accuracy: "61.5%" },
  { name: "Random Forest", desc: "Ensemble of 300 decision trees. Best performer.", accuracy: "67.8%" },
];

const technologies = [
  { name: "Python", category: "Language" },
  { name: "scikit-learn", category: "ML" },
  { name: "pandas", category: "Data" },
  { name: "NLTK", category: "NLP" },
  { name: "TF-IDF", category: "Features" },
  { name: "Next.js", category: "Frontend" },
  { name: "FastAPI", category: "Backend" },
  { name: "Tailwind CSS", category: "Styling" },
  { name: "Chart.js", category: "Charts" },
  { name: "TypeScript", category: "Language" },
  { name: "React", category: "UI" },
  { name: "Lucide Icons", category: "Icons" },
];

const categories = [
  "Technical Support", "Product Support", "Customer Service",
  "IT Support", "Billing and Payments", "Returns and Exchanges",
  "Service Outages and Maintenance", "Sales and Pre-Sales",
  "Human Resources", "General Inquiry",
];

const archLayers = [
  {
    label: "Data Layer",
    color: "#00ffaa",
    items: ["Raw Dataset (28K)", "Cleaned Data (16K)", "TF-IDF Vectors (10K)"],
  },
  {
    label: "ML Pipeline",
    color: "#a855f7",
    items: ["Preprocessing", "Feature Engineering", "Model Training"],
  },
  {
    label: "Intelligence Engine",
    color: "#ff6b35",
    items: ["Category Prediction", "Priority Prediction", "Risk Scoring"],
  },
  {
    label: "Routing & SLA",
    color: "#ff3366",
    items: ["Team Assignment (10 teams)", "SLA Windows", "Escalation Logic"],
  },
  {
    label: "Presentation Layer",
    color: "#00ffaa",
    items: ["FastAPI Backend", "Next.js Frontend", "Vectra Dashboard"],
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">About Project</h1>
        <p className="text-sm text-[#555]">Support Ticket Intelligence System — Vectra</p>
      </div>

      {/* ML Pipeline */}
      <div className="glass p-6">
        <div className="flex items-center gap-2 mb-6">
          <GitBranch className="w-4 h-4 text-[#00ffaa]" />
          <h3 className="text-sm font-semibold text-white">ML Pipeline</h3>
        </div>
        <div className="flex items-start gap-2 overflow-x-auto pb-2">
          {pipeline.map((p, i) => {
            const Icon = p.icon;
            return (
              <div key={p.step} className="flex items-center shrink-0">
                <div className="w-[170px] prediction-card text-center">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-2"
                    style={{ background: `${p.color}12`, border: `1px solid ${p.color}25` }}
                  >
                    <Icon className="w-4 h-4" style={{ color: p.color }} />
                  </div>
                  <p className="text-[0.6rem] font-mono uppercase tracking-widest mb-1" style={{ color: p.color }}>
                    Step {p.step}
                  </p>
                  <p className="text-sm font-semibold text-[#ccc] mb-1">{p.title}</p>
                  <p className="text-[0.7rem] text-[#555]">{p.desc}</p>
                </div>
                {i < pipeline.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-[#333] mx-1 shrink-0 mt-6" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Dataset Summary */}
        <div className="glass p-6">
          <div className="flex items-center gap-2 mb-4">
            <Database className="w-4 h-4 text-[#a855f7]" />
            <h3 className="text-sm font-semibold text-white">Dataset Summary</h3>
          </div>
          <div className="space-y-3">
            {[
              ["Total Tickets", "28,589"],
              ["After Cleaning", "16,338"],
              ["Categories", "10"],
              ["Priority Levels", "3 (High, Medium, Low)"],
              ["TF-IDF Features", "10,000"],
              ["Languages", "English (filtered)"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-[#888]">{label}</span>
                <span className="text-[#ccc] font-medium">{value}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-[rgba(255,255,255,0.04)]">
            <p className="text-[0.65rem] text-[#555] uppercase tracking-wider mb-2">Categories</p>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((c) => (
                <span key={c} className="text-[0.65rem] px-2 py-1 rounded-md bg-[rgba(255,255,255,0.03)] text-[#888] border border-[rgba(255,255,255,0.04)]">
                  {c}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Models Used */}
        <div className="glass p-6">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-4 h-4 text-[#ff6b35]" />
            <h3 className="text-sm font-semibold text-white">Models Used</h3>
          </div>
          <div className="space-y-3">
            {models.map((m) => (
              <div key={m.name} className="prediction-card">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-[#ccc]">{m.name}</span>
                  <span className="text-xs font-mono text-[#00ffaa]">{m.accuracy}</span>
                </div>
                <p className="text-xs text-[#555]">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Project Architecture */}
      <div className="glass p-6">
        <div className="flex items-center gap-2 mb-6">
          <Layers className="w-4 h-4 text-[#00ffaa]" />
          <h3 className="text-sm font-semibold text-white">Project Architecture</h3>
        </div>
        <div className="space-y-3">
          {archLayers.map((layer, li) => (
            <div key={layer.label} className="relative">
              {li < archLayers.length - 1 && (
                <div className="absolute left-[50%] -bottom-3 z-10">
                  <ArrowDown className="w-4 h-4 text-[#333]" />
                </div>
              )}
              <div
                className="rounded-xl p-4 border"
                style={{
                  background: `linear-gradient(135deg, ${layer.color}08, transparent)`,
                  borderColor: `${layer.color}15`,
                }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full" style={{ background: layer.color }} />
                  <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: layer.color }}>
                    {layer.label}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {layer.items.map((item) => (
                    <div
                      key={item}
                      className="rounded-lg px-3 py-2 border text-xs text-[#ccc]"
                      style={{
                        background: `${layer.color}06`,
                        borderColor: `${layer.color}12`,
                      }}
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Technologies Used */}
      <div className="glass p-6">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-4 h-4 text-[#ff6b35]" />
          <h3 className="text-sm font-semibold text-white">Technologies Used</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {technologies.map((t) => (
            <div key={t.name} className="prediction-card text-center">
              <p className="text-sm font-medium text-[#ccc]">{t.name}</p>
              <p className="text-[0.65rem] text-[#555] mt-1">{t.category}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
