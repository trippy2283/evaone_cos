import { useEffect, useState } from "react";
import api, { formatApiErrorDetail } from "../api/client";
import { Plus, Search, Trash2, X, FileText, Loader2, Folder } from "lucide-react";
import { PageLoader, EmptyState } from "../components/States";
import { toast } from "sonner";

export default function Documents() {
  const [docs, setDocs] = useState(null);
  const [folders, setFolders] = useState(["Inbox"]);
  const [folder, setFolder] = useState("");
  const [q, setQ] = useState("");
  const [active, setActive] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", folder: "Inbox", content: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const params = new URLSearchParams();
    if (folder) params.set("folder", folder);
    if (q) params.set("q", q);
    const { data } = await api.get(`/documents?${params.toString()}`);
    setDocs(data);
    if (data.length && (!active || !data.find((d) => d.id === active.id))) {
      setActive(data[0]);
    } else if (!data.length) {
      setActive(null);
    }
  };

  const loadFolders = async () => {
    const { data } = await api.get("/documents/folders");
    setFolders(data.length ? data : ["Inbox"]);
  };

  useEffect(() => { loadFolders(); /* eslint-disable-next-line */ }, []);
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [folder]);
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line
  }, [q]);

  const create = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const { data } = await api.post("/documents", form);
      setOpen(false);
      setForm({ title: "", folder: "Inbox", content: "" });
      toast.success("Document created");
      await loadFolders();
      await load();
      setActive(data);
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail));
    }
    setSaving(false);
  };

  const saveActive = async (patch) => {
    if (!active) return;
    const updated = { ...active, ...patch };
    setActive(updated);
    await api.patch(`/documents/${active.id}`, patch);
    setDocs((prev) => prev?.map((d) => (d.id === active.id ? updated : d)));
  };

  const remove = async (d) => {
    if (!window.confirm(`Delete "${d.title}"?`)) return;
    await api.delete(`/documents/${d.id}`);
    toast.success("Document deleted");
    setActive(null);
    await loadFolders();
    await load();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4 h-[calc(100vh-10rem)]" data-testid="documents-root">
      {/* List pane */}
      <div className="bg-[#121212] border border-white/10 rounded-xl flex flex-col overflow-hidden">
        <div className="p-3 border-b border-white/5 space-y-2">
          <button
            onClick={() => setOpen(true)}
            data-testid="documents-new-button"
            className="w-full bg-white text-black hover:bg-zinc-200 rounded-lg px-3 py-2 text-sm font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4" strokeWidth={2} /> New document
          </button>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
            <input
              value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Search…"
              data-testid="documents-search"
              className="w-full bg-[#0A0A0A] border border-white/10 rounded-md pl-7 pr-2 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none"
            />
          </div>
        </div>

        <div className="p-2 border-b border-white/5">
          <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-600 px-2 py-1 font-semibold">Folders</div>
          <button
            onClick={() => setFolder("")}
            data-testid="folder-all"
            className={`w-full text-left flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition-colors ${folder === "" ? "bg-white/10 text-white" : "text-zinc-400 hover:text-white hover:bg-white/5"}`}
          >
            <Folder className="w-3.5 h-3.5" strokeWidth={1.5} /> All
          </button>
          {folders.map((f) => (
            <button
              key={f} onClick={() => setFolder(f)}
              data-testid={`folder-${f}`}
              className={`w-full text-left flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition-colors ${folder === f ? "bg-white/10 text-white" : "text-zinc-400 hover:text-white hover:bg-white/5"}`}
            >
              <Folder className="w-3.5 h-3.5" strokeWidth={1.5} /> {f}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
          {docs === null ? <PageLoader /> : docs.length === 0 ? (
            <div className="p-6 text-center text-xs text-zinc-500">No documents</div>
          ) : (
            <div className="divide-y divide-white/5">
              {docs.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setActive(d)}
                  data-testid={`doc-item-${d.id}`}
                  className={`w-full text-left px-3 py-2.5 transition-colors ${active?.id === d.id ? "bg-white/5" : "hover:bg-white/5"}`}
                >
                  <div className="text-sm text-white truncate">{d.title}</div>
                  <div className="text-xs text-zinc-500 mt-0.5 truncate">{d.folder} · {new Date(d.updated_at).toLocaleDateString()}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Editor pane */}
      <div className="bg-[#121212] border border-white/10 rounded-xl overflow-hidden flex flex-col">
        {!active ? (
          <div className="flex-1 flex items-center justify-center">
            <EmptyState icon={FileText} title="Select a document" subtitle="Or create a new one to get started." />
          </div>
        ) : (
          <>
            <div className="border-b border-white/5 px-5 py-3 flex items-center gap-3">
              <input
                value={active.title}
                onChange={(e) => setActive({ ...active, title: e.target.value })}
                onBlur={() => saveActive({ title: active.title })}
                data-testid="doc-title-input"
                className="flex-1 bg-transparent text-base font-medium text-white focus:outline-none"
                style={{ fontFamily: 'Outfit' }}
              />
              <input
                value={active.folder}
                onChange={(e) => setActive({ ...active, folder: e.target.value })}
                onBlur={async () => { await saveActive({ folder: active.folder || "Inbox" }); loadFolders(); }}
                data-testid="doc-folder-input"
                className="bg-[#0A0A0A] border border-white/10 rounded-md px-2 py-1 text-xs text-zinc-400 w-32 focus:border-white/30 focus:outline-none"
              />
              <button
                onClick={() => remove(active)}
                data-testid="doc-delete-button"
                className="text-zinc-400 hover:text-red-400 p-1.5 rounded-md hover:bg-white/5 transition-colors"
                aria-label="Delete"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <textarea
              value={active.content}
              onChange={(e) => setActive({ ...active, content: e.target.value })}
              onBlur={() => saveActive({ content: active.content })}
              data-testid="doc-content-textarea"
              placeholder="Start writing…"
              className="flex-1 bg-transparent text-white text-sm leading-relaxed p-5 focus:outline-none resize-none placeholder:text-zinc-600"
            />
            <div className="px-5 py-2 border-t border-white/5 text-[10px] uppercase tracking-[0.18em] text-zinc-600">
              Auto-saves on blur
            </div>
          </>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" data-testid="doc-modal">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-md bg-[#121212] border border-white/10 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-start justify-between mb-5">
              <h2 className="text-xl font-medium text-white" style={{ fontFamily: 'Outfit' }}>New document</h2>
              <button onClick={() => setOpen(false)} data-testid="doc-modal-close" className="text-zinc-400 hover:text-white p-1 rounded-md hover:bg-white/5">
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <form onSubmit={create} className="space-y-4">
              <input
                required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                data-testid="doc-new-title"
                className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30"
                placeholder="Document title"
              />
              <input
                value={form.folder} onChange={(e) => setForm({ ...form, folder: e.target.value })}
                data-testid="doc-new-folder"
                className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3 py-2 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30"
                placeholder="Folder (defaults to Inbox)"
              />
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setOpen(false)} data-testid="doc-cancel" className="flex-1 border border-white/10 hover:bg-white/5 rounded-lg px-4 py-2 text-sm transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving} data-testid="doc-submit" className="flex-1 bg-white text-black hover:bg-zinc-200 disabled:opacity-50 rounded-lg px-4 py-2 text-sm font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-all">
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
