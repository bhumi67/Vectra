"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Ticket,
  Brain,
  BarChart3,
  History,
  Info,
  Shield,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tickets", label: "Incoming Tickets", icon: Ticket },
  { href: "/analysis", label: "Ticket Analysis", icon: Brain },
  { href: "/performance", label: "Model Performance", icon: BarChart3 },
  { href: "/history", label: "Prediction History", icon: History },
  { href: "/about", label: "About Project", icon: Info },
];

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <aside className="w-64 h-full bg-[#0d0d14] border-r border-[rgba(0,255,170,0.06)] flex flex-col">
      <div className="p-6 border-b border-[rgba(0,255,170,0.06)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[rgba(0,255,170,0.2)] to-[rgba(0,255,170,0.05)] flex items-center justify-center border border-[rgba(0,255,170,0.2)]">
            <Shield className="w-5 h-5 text-[#00ffaa]" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Vectra</h1>
            <p className="text-[0.65rem] text-[#555] uppercase tracking-widest">Intelligence System</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`nav-link ${isActive ? "active" : ""}`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[rgba(0,255,170,0.06)]">
        <div className="glass p-3 text-center">
          <p className="text-[0.65rem] text-[#555] uppercase tracking-wider mb-1">Status</p>
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#00ffaa] animate-pulse-glow" />
            <span className="text-xs text-[#00ffaa] font-medium">System Online</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
