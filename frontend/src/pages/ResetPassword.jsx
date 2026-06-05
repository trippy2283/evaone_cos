import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import api, { formatApiErrorDetail } from "../api/client";
import { Sparkles, Loader2, ArrowLeft } from "lucide-react";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [token, setToken] = useState(params.get("token") || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await api.post("/auth/reset-password", { token, new_password: password });
      setDone(true);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || "Request failed");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-sm page-fade-in">
        <Link to="/login" className="inline-flex items-center gap-2 text-zinc-400 hover:text-white mb-8 text-sm transition-colors" data-testid="reset-back-link">
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back to sign in
        </Link>
        <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center mb-6">
          <Sparkles className="w-4 h-4" strokeWidth={2} />
        </div>
        <h1 className="text-3xl font-semibold tracking-tight mb-2" style={{ fontFamily: 'Outfit' }}>Set new password</h1>
        <p className="text-sm text-zinc-500 mb-8">Paste your reset token and pick a new password.</p>

        {done ? (
          <div className="bg-white/5 border border-white/10 rounded-lg p-4 text-sm text-zinc-300" data-testid="reset-success">
            Password updated. Redirecting to sign in…
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4" data-testid="reset-form">
            <div>
              <label className="block text-xs uppercase tracking-[0.18em] text-zinc-500 mb-2 font-semibold">Reset token</label>
              <input
                type="text" required value={token} onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token"
                data-testid="reset-token-input"
                className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3.5 py-2.5 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.18em] text-zinc-500 mb-2 font-semibold">New password</label>
              <input
                type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                data-testid="reset-password-input"
                className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3.5 py-2.5 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30 transition-all"
              />
            </div>
            {error && <div className="text-sm text-red-400" data-testid="reset-error">{error}</div>}
            <button
              type="submit" disabled={loading}
              data-testid="reset-submit-button"
              className="w-full bg-white text-black hover:bg-zinc-200 disabled:opacity-50 rounded-lg px-4 py-2.5 font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Update password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
