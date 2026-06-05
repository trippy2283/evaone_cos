import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, FolderKanban, FileText, CheckSquare,
  Users, Settings as SettingsIcon, Sparkles, ChevronRight, X
} from "lucide-react";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, testId: "nav-dashboard" },
  { to: "/boardroom", label: "Boardroom AI", icon: Users, testId: "nav-boardroom" },
  { to: "/projects", label: "Projects", icon: FolderKanban, testId: "nav-projects" },
  { to: "/tasks", label: "Tasks", icon: CheckSquare, testId: "nav-tasks" },
  { to: "/documents", label: "Documents", icon: FileText, testId: "nav-documents" },
];

const BOTTOM_NAV = [
  { to: "/settings", label: "Settings", icon: SettingsIcon, testId: "nav-settings" },
];

export default function Sidebar({ open, onClose }) {
  const location = useLocation();

  const content = (
    <div className="flex h-full flex-col bg-[#070707] border-r border-white/5">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/5">
        <div className="flex items-center gap-2.5" data-testid="sidebar-brand">
          <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center">
            <Sparkles className="w-4 h-4" strokeWidth={2} />
          </div>
          <div className="leading-tight">
            <div className="font-semibold text-white tracking-tight" style={{ fontFamily: 'Outfit' }}>EvaOne</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Executive OS</div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="md:hidden text-zinc-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5"
          data-testid="sidebar-close"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 overflow-y-auto">
        <div className="px-2 mb-2 text-[10px] uppercase tracking-[0.2em] text-zinc-600 font-semibold">Workspace</div>
        <ul className="space-y-0.5">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = location.pathname.startsWith(item.to);
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={onClose}
                  data-testid={item.testId}
                  className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    active
                      ? "bg-white/10 text-white"
                      : "text-zinc-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                  <span className="flex-1">{item.label}</span>
                  {active && <ChevronRight className="w-3.5 h-3.5 opacity-60" strokeWidth={1.5} />}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom nav */}
      <div className="px-3 py-4 border-t border-white/5">
        <ul className="space-y-0.5">
          {BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            const active = location.pathname.startsWith(item.to);
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={onClose}
                  data-testid={item.testId}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    active
                      ? "bg-white/10 text-white"
                      : "text-zinc-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="hidden md:flex w-64 shrink-0">
        {content}
      </aside>

      {/* Mobile drawer */}
      <div
        className={`md:hidden fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <div
          onClick={onClose}
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-200 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          className={`absolute left-0 top-0 bottom-0 w-72 transform transition-transform duration-200 ease-out ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {content}
        </div>
      </div>
    </>
  );
}
