import { useEffect, useState } from "react";
import api, { formatApiErrorDetail } from "../api/client";
import { Plus, Trash2, X, CheckSquare, Loader2, Flame, Circle, CheckCircle2, Clock } from "lucide-react";
import { PageLoader, EmptyState } from "../components/States";
import { toast } from "sonner";

const PRIORITIES = [
  { value: "low", label: "Low", color: "bg-zinc-600" },
  { value: "medium", label: "Medium", color: "bg-zinc-400" },
  { value: "high", label: "High", color: "bg-amber-400" },
  { value: "urgent", label: "Urgent", color: "bg-red-400" },
];
const STATUSES = [
  { value: "todo", label: "To do", icon: Circle },
  { value: "in_progress", label: "In progress", icon: Clock },
  { value: "done", label: "Done", icon: CheckCircle2 },
];

export default function Tasks() {
  const [tasks, setTasks] = useState(null);
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState({ status: "", priority: "", project_id: "" });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", priority: "medium", status: "todo", project_id: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const params = new URLSearchParams();
    if (filter.status) params.set("status", filter.status);
    if (filter.priority) params.set("priority", filter.priority);
    if (filter.project_id) params.set("project_id", filter.project_id);
    const { data } = await api.get(`/tasks?${params.toString()}`);
    setTasks(data);
  };

  useEffect(() => {
    api.get("/projects").then((r) => setProjects(r.data));
  }, []);

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [filter]);

  const create = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const payload = { ...form, project_id: form.project_id || null };
      await api.post("/tasks", payload);
      setOpen(false);
      setForm({ title: "", description: "", priority: "medium", status: "todo", project_id: "" });
      toast.success("Task created");
      load();
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail));
    }
    setSaving(false);
  };

  const cycleStatus = async (t) => {
    const order = ["todo", "in_progress", "done"];
    const next = order[(order.indexOf(t.status) + 1) % order.length];
    await api.patch(`/tasks/${t.id}`, { status: next });
    load();
  };

  const remove = async (t) => {
    if (!window.confirm("Delete this task?")) return;
    await api.delete(`/tasks/${t.id}`);
    toast.success("Task deleted");
    load();
  };

  return (
    <div className="space-y-6" data-testid="tasks-root">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}
          data-testid="filter-status"
          className="bg-[#121212] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
        >
          <option value="">All status</option>
          {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select
          value={filter.priority} onChange={(e) => setFilter({ ...filter, priority: e.target.value })}
          data-testid="filter-priority"
          className="bg-[#121212] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
        >
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
        <select
          value={filter.project_id} onChange={(e) => setFilter({ ...filter, project_id: e.target.value })}
          data-testid="filter-project"
          className="bg-[#121212] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
        >
          <option value="">All projects</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <button
          onClick={() => setOpen(true)}
          data-testid="tasks-new-button"
          className="ml-auto bg-white text-black hover:bg-zinc-200 rounded-lg px-4 py-2 text-sm font-medium flex items-center gap-2 active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4" strokeWidth={2} /> New task
        </button>
      </div>

      {tasks === null ? (
        <PageLoader />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks"
          subtitle="Create your first task to start moving."
          action={
            <button onClick={() => setOpen(true)} data-testid="tasks-empty-cta" className="bg-white text-black hover:bg-zinc-200 rounded-lg px-4 py-2 text-sm font-medium flex items-center gap-2 mx-auto active:scale-[0.98] transition-all">
              <Plus className="w-4 h-4" strokeWidth={2} /> Create task
            </button>
          }
        />
      ) : (
        <div className="bg-[#121212] border border-white/10 rounded-xl overflow-hidden divide-y divide-white/5 stagger">
          {tasks.map((t) => {
            const pri = PRIORITIES.find((p) => p.value === t.priority);
            const st = STATUSES.find((s) => s.value === t.status) || STATUSES[0];
            const Icon = st.icon;
            const project = projects.find((p) => p.id === t.project_id);
            return (
              <div key={t.id} className="px-4 sm:px-5 py-3 flex items-center gap-3 group hover:bg-white/5 transition-colors" data-testid={`task-row-${t.id}`}>
                <button
                  onClick={() => cycleStatus(t)}
                  data-testid={`task-status-${t.id}`}
                  className="text-zinc-400 hover:text-white transition-colors"
                  aria-label={`Status: ${st.label}`}
                >
                  <Icon className={`w-4 h-4 ${t.status === "done" ? "text-emerald-400" : ""}`} strokeWidth={1.5} />
                </button>
                <div className="flex-1 min-w-0">
                  <div className={`text-sm ${t.status === "done" ? "line-through text-zinc-500" : "text-white"} truncate`}>
                    {t.title}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-zinc-500">
                    <span className="flex items-center gap-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${pri?.color}`} />
                      {pri?.label}
                    </span>
                    {project && <><span>·</span><span className="truncate">{project.name}</span></>}
                  </div>
                </div>
                {t.priority === "urgent" && t.status !== "done" && (
                  <Flame className="w-3.5 h-3.5 text-red-400" strokeWidth={1.5} />
                )}
                <button
                  onClick={() => remove(t)}
                  data-testid={`task-delete-${t.id}`}
                  className="opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-red-400 p-1 rounded-md transition-all"
                  aria-label="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" data-testid="task-modal">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-md bg-[#121212] border border-white/10 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-start justify-between mb-5">
              <h2 className="text-xl font-medium text-white" style={{ fontFamily: 'Outfit' }}>New task</h2>
              <button onClick={() => setOpen(false)} data-testid="task-modal-close" className="text-zinc-400 hover:text-white p-1 rounded-md hover:bg-white/5">
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <form onSubmit={create} className="space-y-4">
              <input
                required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                data-testid="task-title-input"
                className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30"
                placeholder="Task title"
              />
              <textarea
                rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                data-testid="task-description-input"
                className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30 resize-none"
                placeholder="Add detail (optional)"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  data-testid="task-priority-select"
                  className="bg-[#0A0A0A] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
                >
                  {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
                <select
                  value={form.project_id} onChange={(e) => setForm({ ...form, project_id: e.target.value })}
                  data-testid="task-project-select"
                  className="bg-[#0A0A0A] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
                >
                  <option value="">No project</option>
                  {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setOpen(false)} data-testid="task-cancel" className="flex-1 border border-white/10 hover:bg-white/5 rounded-lg px-4 py-2 text-sm transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving} data-testid="task-submit" className="flex-1 bg-white text-black hover:bg-zinc-200 disabled:opacity-50 rounded-lg px-4 py-2 text-sm font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-all">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
