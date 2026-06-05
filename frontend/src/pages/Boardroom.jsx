import { useEffect, useState } from "react";
import api, { formatApiErrorDetail } from "../api/client";
import { Send, Loader2, Trash2, Users } from "lucide-react";
import { toast } from "sonner";

const ROLES = [
  { key: "ALL", title: "Full Board", lens: "All five executives weigh in", avatar: null },
  { key: "CEO", title: "Chief Executive", lens: "Vision, strategy, growth",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzV8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMGF2YXRhcnxlbnwwfHx8fDE3ODA1MTU5NTN8MA&ixlib=rb-4.1.0&q=85" },
  { key: "COO", title: "Chief Operating",  lens: "Operations, execution",
    avatar: "https://images.unsplash.com/photo-1607746882042-944635dfe10e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzV8MHwxfHNlYXJjaHwzfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMGF2YXRhcnxlbnwwfHx8fDE3ODA1MTU5NTN8MA&ixlib=rb-4.1.0&q=85" },
  { key: "CFO", title: "Chief Financial",  lens: "Finance, runway, ROI",
    avatar: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzV8MHwxfHNlYXJjaHwyfHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMGF2YXRhcnxlbnwwfHx8fDE3ODA1MTU5NTN8MA&ixlib=rb-4.1.0&q=85" },
  { key: "CTO", title: "Chief Technology", lens: "Engineering, systems",
    avatar: "https://images.pexels.com/photos/20157010/pexels-photo-20157010.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" },
  { key: "CMO", title: "Chief Marketing",  lens: "Brand, growth, positioning",
    avatar: "https://images.unsplash.com/photo-1740252117070-7aa2955b25f8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzV8MHwxfHNlYXJjaHw0fHxwcm9mZXNzaW9uYWwlMjBwb3J0cmFpdCUyMGF2YXRhcnxlbnwwfHx8fDE3ODA1MTU5NTN8MA&ixlib=rb-4.1.0&q=85" },
];

function RoleAvatar({ role, size = 36 }) {
  const r = ROLES.find((x) => x.key === role);
  if (!r || !r.avatar) {
    return (
      <div className="rounded-full bg-white/10 flex items-center justify-center text-white text-xs font-semibold" style={{ width: size, height: size }}>
        <Users className="w-4 h-4" strokeWidth={1.5} />
      </div>
    );
  }
  return (
    <img src={r.avatar} alt={r.title} className="rounded-full object-cover" style={{ width: size, height: size }} />
  );
}

export default function Boardroom() {
  const [role, setRole] = useState("ALL");
  const [question, setQuestion] = useState("");
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const { data } = await api.get("/boardroom");
    setConversations(data);
  };

  useEffect(() => { load(); }, []);

  const ask = async (e) => {
    e?.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    try {
      await api.post("/boardroom/ask", { role, question });
      setQuestion("");
      load();
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail));
    }
    setLoading(false);
  };

  const remove = async (id) => {
    await api.delete(`/boardroom/${id}`);
    load();
  };

  return (
    <div className="space-y-6" data-testid="boardroom-root">
      {/* Role picker */}
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-3 font-semibold">Choose counsel</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {ROLES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRole(r.key)}
              data-testid={`role-${r.key}`}
              className={`group relative bg-[#121212] border rounded-xl p-3 text-left transition-all ${
                role === r.key ? "border-white/30 bg-white/5" : "border-white/10 hover:border-white/20"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <RoleAvatar role={r.key} size={32} />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-white truncate" style={{ fontFamily: 'Outfit' }}>{r.key}</div>
                  <div className="text-[10px] text-zinc-500 truncate">{r.title}</div>
                </div>
              </div>
              <div className="mt-2 text-[10px] text-zinc-500 leading-tight line-clamp-2">{r.lens}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Ask */}
      <form onSubmit={ask} className="bg-[#121212] border border-white/10 rounded-2xl p-4 focus-glow" data-testid="boardroom-form">
        <textarea
          value={question} onChange={(e) => setQuestion(e.target.value)}
          rows={3}
          placeholder={`Ask the ${role === "ALL" ? "full board" : role}…  (e.g. Should we raise prices by 20% next quarter?)`}
          data-testid="boardroom-question"
          className="w-full bg-transparent text-white placeholder:text-zinc-600 focus:outline-none resize-none"
        />
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
          <div className="text-xs text-zinc-500">Asking <span className="text-white font-medium">{role}</span></div>
          <button
            type="submit" disabled={loading || !question.trim()}
            data-testid="boardroom-submit"
            className="bg-white text-black hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg px-4 py-2 text-sm font-medium flex items-center gap-2 active:scale-[0.98] transition-all"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" strokeWidth={2} />}
            Ask
          </button>
        </div>
      </form>

      {/* Conversations */}
      <div className="space-y-4">
        {conversations.length === 0 && (
          <div className="text-center text-sm text-zinc-500 py-12">
            No conversations yet. Ask your first question above.
          </div>
        )}
        {conversations.map((c) => (
          <div key={c.id} className="bg-[#121212] border border-white/10 rounded-2xl p-5" data-testid={`convo-${c.id}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-600 font-semibold">{new Date(c.created_at).toLocaleString()}</div>
                <div className="mt-1 text-white text-base leading-relaxed" style={{ fontFamily: 'Outfit' }}>{c.question}</div>
              </div>
              <button
                onClick={() => remove(c.id)}
                data-testid={`convo-delete-${c.id}`}
                className="text-zinc-500 hover:text-red-400 p-1.5 rounded-md hover:bg-white/5 transition-colors"
                aria-label="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {c.messages.map((m, i) => (
                <div key={i} className="flex gap-3" data-testid={`message-${m.role}`}>
                  <RoleAvatar role={m.role} size={36} />
                  <div className="flex-1 min-w-0 bg-white/5 border border-white/5 rounded-xl px-4 py-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="text-sm font-medium text-white">{m.title}</div>
                      <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">{m.role}</div>
                    </div>
                    <p className="mt-1.5 text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">{m.response}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
