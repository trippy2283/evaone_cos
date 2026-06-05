import { useEffect, useState } from "react";
import api, { formatApiErrorDetail } from "../api/client";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { Switch } from "../components/ui/switch";
import { Sun, Moon, Loader2, Users, BookOpen, Wand2, ListTodo } from "lucide-react";
import { toast } from "sonner";

const MODULES = [
  { key: "boardroom", label: "Boardroom AI", desc: "Virtual executive team counsel.", icon: Users },
  { key: "research", label: "Research AI", desc: "Summaries, analysis, planning.", icon: BookOpen },
  { key: "creative", label: "Creative AI", desc: "Content, branding, design ideas.", icon: Wand2 },
  { key: "productivity", label: "Productivity AI", desc: "Tasks, priorities, scheduling.", icon: ListTodo },
];

const PROVIDERS = [
  { value: "mock", label: "Built-in (Mock)" },
  { value: "openai", label: "OpenAI" },
  { value: "anthropic", label: "Anthropic" },
  { value: "gemini", label: "Google Gemini" },
];

export default function Settings() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/settings").then((r) => setSettings(r.data));
  }, []);

  const patch = async (data) => {
    setSaving(true);
    try {
      const res = await api.patch("/settings", data);
      setSettings(res.data);
      if (data.theme) setTheme(data.theme);
      toast.success("Settings updated");
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail));
    }
    setSaving(false);
  };

  if (!settings) {
    return <div className="flex justify-center py-20"><Loader2 className="w-5 h-5 animate-spin text-zinc-500" strokeWidth={1.5} /></div>;
  }

  return (
    <div className="max-w-3xl space-y-8" data-testid="settings-root">
      {/* Profile */}
      <section className="bg-[#121212] border border-white/10 rounded-2xl p-6">
        <h2 className="text-lg font-medium text-white mb-1" style={{ fontFamily: 'Outfit' }}>Profile</h2>
        <p className="text-xs text-zinc-500 mb-6">Your account details.</p>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-zinc-200 to-zinc-400 text-black flex items-center justify-center font-semibold text-lg">
            {(user?.name || user?.email).slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="text-white font-medium" data-testid="settings-user-name">{user?.name}</div>
            <div className="text-sm text-zinc-500" data-testid="settings-user-email">{user?.email}</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-600 mt-1">{user?.role}</div>
          </div>
        </div>
      </section>

      {/* Theme */}
      <section className="bg-[#121212] border border-white/10 rounded-2xl p-6">
        <h2 className="text-lg font-medium text-white mb-1" style={{ fontFamily: 'Outfit' }}>Appearance</h2>
        <p className="text-xs text-zinc-500 mb-6">Choose your interface theme.</p>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => patch({ theme: "dark" })}
            data-testid="theme-dark"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-colors ${
              theme === "dark" ? "border-white/30 bg-white/5" : "border-white/10 hover:bg-white/5"
            }`}
          >
            <Moon className="w-4 h-4" strokeWidth={1.5} />
            <span className="text-sm">Dark</span>
          </button>
          <button
            onClick={() => patch({ theme: "light" })}
            data-testid="theme-light"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-colors ${
              theme === "light" ? "border-white/30 bg-white/5" : "border-white/10 hover:bg-white/5"
            }`}
          >
            <Sun className="w-4 h-4" strokeWidth={1.5} />
            <span className="text-sm">Light</span>
          </button>
        </div>
      </section>

      {/* Notifications */}
      <section className="bg-[#121212] border border-white/10 rounded-2xl p-6">
        <h2 className="text-lg font-medium text-white mb-1" style={{ fontFamily: 'Outfit' }}>Notifications</h2>
        <p className="text-xs text-zinc-500 mb-6">In-app activity alerts.</p>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-white">Enable notifications</div>
            <div className="text-xs text-zinc-500">Get notified for important updates.</div>
          </div>
          <Switch
            checked={!!settings.notifications}
            onCheckedChange={(v) => patch({ notifications: v })}
            data-testid="settings-notifications-toggle"
          />
        </div>
      </section>

      {/* AI Provider */}
      <section className="bg-[#121212] border border-white/10 rounded-2xl p-6">
        <h2 className="text-lg font-medium text-white mb-1" style={{ fontFamily: 'Outfit' }}>AI provider</h2>
        <p className="text-xs text-zinc-500 mb-6">MVP uses the built-in mock provider. Real providers coming soon.</p>
        <select
          value={settings.ai_provider}
          onChange={(e) => patch({ ai_provider: e.target.value })}
          data-testid="settings-ai-provider"
          className="w-full max-w-xs bg-[#0A0A0A] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
        >
          {PROVIDERS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
      </section>

      {/* Modules */}
      <section className="bg-[#121212] border border-white/10 rounded-2xl p-6">
        <h2 className="text-lg font-medium text-white mb-1" style={{ fontFamily: 'Outfit' }}>Modules</h2>
        <p className="text-xs text-zinc-500 mb-6">Enable or disable AI modules.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {MODULES.map((m) => {
            const Icon = m.icon;
            const enabled = settings.modules?.[m.key];
            return (
              <div key={m.key} className="flex items-start justify-between bg-[#0A0A0A] border border-white/10 rounded-xl px-4 py-3" data-testid={`module-${m.key}`}>
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center mt-0.5">
                    <Icon className="w-4 h-4 text-zinc-400" strokeWidth={1.5} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm text-white" style={{ fontFamily: 'Outfit' }}>{m.label}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">{m.desc}</div>
                  </div>
                </div>
                <Switch
                  checked={!!enabled}
                  onCheckedChange={(v) => patch({ modules: { ...settings.modules, [m.key]: v } })}
                  data-testid={`module-toggle-${m.key}`}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Privacy */}
      <section className="bg-[#121212] border border-white/10 rounded-2xl p-6">
        <h2 className="text-lg font-medium text-white mb-1" style={{ fontFamily: 'Outfit' }}>Privacy</h2>
        <p className="text-xs text-zinc-500 mb-3">Your data is yours.</p>
        <div className="text-sm text-zinc-400 leading-relaxed">
          EvaOne stores your projects, tasks, documents and AI sessions privately to your account. No data is shared externally in the MVP build.
        </div>
      </section>

      {saving && <div className="text-xs text-zinc-500">Saving…</div>}
    </div>
  );
}
