import { useEffect, useState } from "react";
import api, { formatApiErrorDetail } from "../api/client";
import { Plus, Search, Archive, ArchiveRestore, Trash2, X, FolderKanban, Loader2 } from "lucide-react";
import { PageLoader, EmptyState } from "../components/States";
import { toast } from "sonner";

const COLORS = [
  { hex: "#FFFFFF", name: "white" },
  { hex: "#F59E0B", name: "amber" },
  { hex: "#10B981", name: "emerald" },
  { hex: "#3B82F6", name: "blue" },
  { hex: "#EC4899", name: "pink" },
  { hex: "#A78BFA", name: "violet" },
];

export default function Projects() {
  const [items, setItems] = useState(null);
  const [archived, setArchived] = useState(false);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", color: "#FFFFFF" });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data } = await api.get(`/projects?archived=${archived}${q ? `&q=${encodeURIComponent(q)}` : ""}`);
    setItems(data);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [archived]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [q]);

  const create = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await api.post("/projects", form);
      setOpen(false);
      setForm({ name: "", description: "", color: "#FFFFFF" });
      toast.success("Project created");
      load();
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail));
    }
    setSaving(false);
  };

  const toggleArchive = async (p) => {
    await api.patch(`/projects/${p.id}`, { archived: !p.archived });
    toast.success(p.archived ? "Project restored" : "Project archived");
    load();
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete project "${p.name}"?`)) return;
    await api.delete(`/projects/${p.id}`);
    toast.success("Project deleted");
    load();
  };

  return (
    <div className="space-y-6" data-testid="projects-root">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
          <input
            value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Search projects…"
            data-testid="projects-search"
            className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30 transition-all"
          />
        </div>
        <div className="flex bg-[#121212] border border-white/10 rounded-lg p-0.5">
          <button
            onClick={() => setArchived(false)}
            data-testid="projects-tab-active"
            className={`px-3 py-1.5 rounded-md text-xs transition-colors ${!archived ? "bg-white text-black" : "text-zinc-400 hover:text-white"}`}
          >Active</button>
          <button
            onClick={() => setArchived(true)}
            data-testid="projects-tab-archived"
            className={`px-3 py-1.5 rounded-md text-xs transition-colors ${archived ? "bg-white text-black" : "text-zinc-400 hover:text-white"}`}
          >Archived</button>
        </div>
        <button
          onClick={() => setOpen(true)}
          data-testid="projects-new-button"
          className="ml-auto bg-white text-black hover:bg-zinc-200 rounded-lg px-4 py-2 text-sm font-medium flex items-center gap-2 active:scale-[0.98] transition-all"
        >
          <Plus className="w-4 h-4" strokeWidth={2} /> New project
        </button>
      </div>

      {items === null ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={archived ? "No archived projects" : "No projects yet"}
          subtitle={archived ? "Archived projects appear here." : "Create your first project to organize your work."}
          action={!archived && (
            <button
              onClick={() => setOpen(true)}
              data-testid="projects-empty-cta"
              className="bg-white text-black hover:bg-zinc-200 rounded-lg px-4 py-2 text-sm font-medium flex items-center gap-2 mx-auto active:scale-[0.98] transition-all"
            >
              <Plus className="w-4 h-4" strokeWidth={2} /> Create project
            </button>
          )}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
          {items.map((p) => (
            <div key={p.id} className="bg-[#121212] border border-white/10 rounded-xl p-5 card-hover group" data-testid={`project-card-${p.id}`}>
              <div className="flex items-start justify-between">
                <span className="w-2.5 h-2.5 rounded-full mt-1.5" style={{ backgroundColor: p.color }} />
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => toggleArchive(p)}
                    data-testid={`project-archive-${p.id}`}
                    className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
                    aria-label={p.archived ? "Restore" : "Archive"}
                  >
                    {p.archived
                      ? <ArchiveRestore className="w-3.5 h-3.5" strokeWidth={1.5} />
                      : <Archive className="w-3.5 h-3.5" strokeWidth={1.5} />}
                  </button>
                  <button
                    onClick={() => remove(p)}
                    data-testid={`project-delete-${p.id}`}
                    className="p-1.5 rounded-md text-zinc-400 hover:text-red-400 hover:bg-white/5 transition-colors"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
              <h3 className="mt-3 text-base font-medium text-white" style={{ fontFamily: 'Outfit' }}>{p.name}</h3>
              {p.description && <p className="mt-1.5 text-sm text-zinc-500 line-clamp-2">{p.description}</p>}
              <div className="mt-4 text-[10px] uppercase tracking-[0.18em] text-zinc-600">
                Updated {new Date(p.updated_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" data-testid="project-modal">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-md bg-[#121212] border border-white/10 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-xl font-medium text-white" style={{ fontFamily: 'Outfit' }}>New project</h2>
                <p className="text-xs text-zinc-500 mt-1">A workspace for your initiative.</p>
              </div>
              <button onClick={() => setOpen(false)} data-testid="project-modal-close" className="text-zinc-400 hover:text-white p-1 rounded-md hover:bg-white/5">
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <form onSubmit={create} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-zinc-500 mb-2 font-semibold">Name</label>
                <input
                  required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  data-testid="project-name-input"
                  className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30"
                  placeholder="e.g. Q1 Launch"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-zinc-500 mb-2 font-semibold">Description</label>
                <textarea
                  rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  data-testid="project-description-input"
                  className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30 resize-none"
                  placeholder="What's this project about?"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-zinc-500 mb-2 font-semibold">Color</label>
                <div className="flex gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c.hex} type="button"
                      onClick={() => setForm({ ...form, color: c.hex })}
                      data-testid={`project-color-${c.name}`}
                      className={`w-7 h-7 rounded-full transition-transform ${form.color === c.hex ? "ring-2 ring-white scale-110" : "hover:scale-110"}`}
                      style={{ backgroundColor: c.hex }}
                      aria-label={`Color ${c.name}`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setOpen(false)} data-testid="project-cancel" className="flex-1 border border-white/10 hover:bg-white/5 rounded-lg px-4 py-2 text-sm transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving} data-testid="project-submit" className="flex-1 bg-white text-black hover:bg-zinc-200 disabled:opacity-50 rounded-lg px-4 py-2 text-sm font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-all">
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
