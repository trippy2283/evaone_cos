import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../contexts/AuthContext";
import {
  FolderKanban, CheckSquare, FileText, MessageSquare,
  Plus, ArrowUpRight, Flame, Sparkles
} from "lucide-react";

function StatCard({ label, value, hint, icon: Icon, testId }) {
  return (
    <div className="bg-[#121212] border border-white/10 rounded-xl p-5 card-hover" data-testid={testId}>
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 font-semibold">{label}</div>
          <div className="mt-2 text-3xl font-semibold text-white tracking-tight" style={{ fontFamily: 'Outfit' }}>{value}</div>
          {hint && <div className="text-xs text-zinc-500 mt-1">{hint}</div>}
        </div>
        <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center">
          <Icon className="w-4 h-4 text-zinc-400" strokeWidth={1.5} />
        </div>
      </div>
    </div>
  );
}

const PRIORITY_DOT = {
  urgent: "bg-red-400",
  high: "bg-amber-400",
  medium: "bg-zinc-400",
  low: "bg-zinc-600",
};

const STATUS_LABEL = { todo: "To do", in_progress: "In progress", done: "Done" };

const EMPTY = {
  stats: { projects_active: 0, projects_archived: 0, tasks_open: 0, tasks_done: 0, tasks_urgent: 0, documents: 0, ai_conversations: 0 },
  recent_tasks: [], recent_projects: [], recent_documents: [],
};

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(EMPTY);

  useEffect(() => {
    let alive = true;
    api.get("/dashboard/stats").then((r) => { if (alive) setData(r.data); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const { stats, recent_tasks, recent_projects, recent_documents } = data;
  const firstName = (user?.name || "there").split(" ")[0];

  return (
    <div className="space-y-8" data-testid="dashboard-root">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-3">Today</div>
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight" style={{ fontFamily: 'Outfit' }}>
          Welcome back, {firstName}.
        </h2>
        <p className="text-zinc-500 mt-2 text-sm">Here's a snapshot of your workspace.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger">
        <StatCard label="Active projects" value={stats.projects_active} icon={FolderKanban} testId="stat-projects" />
        <StatCard label="Open tasks" value={stats.tasks_open} hint={`${stats.tasks_urgent} urgent`} icon={CheckSquare} testId="stat-tasks" />
        <StatCard label="Documents" value={stats.documents} icon={FileText} testId="stat-documents" />
        <StatCard label="AI sessions" value={stats.ai_conversations} icon={MessageSquare} testId="stat-conversations" />
      </div>

      {/* Quick actions */}
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-3 font-semibold">Quick actions</div>
        <div className="flex flex-wrap gap-2">
          <Link to="/boardroom" data-testid="quick-boardroom" className="bg-white text-black hover:bg-zinc-200 rounded-lg px-4 py-2 text-sm font-medium flex items-center gap-2 active:scale-[0.98] transition-all">
            <Sparkles className="w-4 h-4" strokeWidth={2} /> Ask the Boardroom
          </Link>
          <Link to="/projects" data-testid="quick-project" className="border border-white/10 hover:border-white/20 hover:bg-white/5 rounded-lg px-4 py-2 text-sm flex items-center gap-2 transition-all">
            <Plus className="w-4 h-4" strokeWidth={1.5} /> New project
          </Link>
          <Link to="/tasks" data-testid="quick-task" className="border border-white/10 hover:border-white/20 hover:bg-white/5 rounded-lg px-4 py-2 text-sm flex items-center gap-2 transition-all">
            <Plus className="w-4 h-4" strokeWidth={1.5} /> New task
          </Link>
          <Link to="/documents" data-testid="quick-doc" className="border border-white/10 hover:border-white/20 hover:bg-white/5 rounded-lg px-4 py-2 text-sm flex items-center gap-2 transition-all">
            <Plus className="w-4 h-4" strokeWidth={1.5} /> New note
          </Link>
        </div>
      </div>

      {/* Recent grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent tasks */}
        <div className="bg-[#121212] border border-white/10 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
            <h3 className="text-sm font-medium text-white">Recent tasks</h3>
            <Link to="/tasks" className="text-xs text-zinc-500 hover:text-white flex items-center gap-1 transition-colors" data-testid="link-all-tasks">
              All <ArrowUpRight className="w-3 h-3" strokeWidth={1.5} />
            </Link>
          </div>
          <div className="divide-y divide-white/5">
            {recent_tasks.length === 0 && (
              <div className="px-5 py-8 text-sm text-zinc-500 text-center">No tasks yet.</div>
            )}
            {recent_tasks.map((t) => (
              <div key={t.id} className="px-5 py-3 flex items-center gap-3" data-testid={`recent-task-${t.id}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${PRIORITY_DOT[t.priority] || "bg-zinc-500"}`} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-white truncate">{t.title}</div>
                  <div className="text-xs text-zinc-500">{STATUS_LABEL[t.status] || t.status}</div>
                </div>
                {t.priority === "urgent" && <Flame className="w-3.5 h-3.5 text-red-400" strokeWidth={1.5} />}
              </div>
            ))}
          </div>
        </div>

        {/* Recent projects */}
        <div className="bg-[#121212] border border-white/10 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
            <h3 className="text-sm font-medium text-white">Active projects</h3>
            <Link to="/projects" className="text-xs text-zinc-500 hover:text-white flex items-center gap-1 transition-colors" data-testid="link-all-projects">
              All <ArrowUpRight className="w-3 h-3" strokeWidth={1.5} />
            </Link>
          </div>
          <div className="divide-y divide-white/5">
            {recent_projects.length === 0 && (
              <div className="px-5 py-8 text-sm text-zinc-500 text-center">No projects yet.</div>
            )}
            {recent_projects.map((p) => (
              <div key={p.id} className="px-5 py-3 flex items-center gap-3" data-testid={`recent-project-${p.id}`}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color || "#fff" }} />
                <div className="flex-1 min-w-0 text-sm text-white truncate">{p.name}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent docs */}
        <div className="bg-[#121212] border border-white/10 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
            <h3 className="text-sm font-medium text-white">Recent documents</h3>
            <Link to="/documents" className="text-xs text-zinc-500 hover:text-white flex items-center gap-1 transition-colors" data-testid="link-all-docs">
              All <ArrowUpRight className="w-3 h-3" strokeWidth={1.5} />
            </Link>
          </div>
          <div className="divide-y divide-white/5">
            {recent_documents.length === 0 && (
              <div className="px-5 py-8 text-sm text-zinc-500 text-center">No documents yet.</div>
            )}
            {recent_documents.map((d) => (
              <div key={d.id} className="px-5 py-3 flex items-center gap-3" data-testid={`recent-doc-${d.id}`}>
                <FileText className="w-3.5 h-3.5 text-zinc-500" strokeWidth={1.5} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-white truncate">{d.title}</div>
                  <div className="text-xs text-zinc-500">{d.folder}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
