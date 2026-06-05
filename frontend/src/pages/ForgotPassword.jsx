import { useState } from "react";
import { Link } from "react-router-dom";
import api, { formatApiErrorDetail } from "../api/client";
import { Sparkles, Loader2, ArrowLeft } from "lucide-react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      setDone(true);
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || "Request failed");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-sm page-fade-in">
        <Link to="/login" className="inline-flex items-center gap-2 text-zinc-400 hover:text-white mb-8 text-sm transition-colors" data-testid="forgot-back-link">
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Back to sign in
        </Link>

        <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center mb-6">
          <Sparkles className="w-4 h-4" strokeWidth={2} />
        </div>

        <h1 className="text-3xl font-semibold tracking-tight mb-2" style={{ fontFamily: 'Outfit' }}>Reset password</h1>
        <p className="text-sm text-zinc-500 mb-8">Enter your email and we'll send a reset link.</p>

        {done ? (
          <div className="bg-white/5 border border-white/10 rounded-lg p-4 text-sm text-zinc-300" data-testid="forgot-success">
            If an account exists for <span className="text-white font-medium">{email}</span>, a reset link has been sent. The reset link is also logged to the server console for development.
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4" data-testid="forgot-form">
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              data-testid="forgot-email-input"
              className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3.5 py-2.5 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30 transition-all"
            />
            {error && <div className="text-sm text-red-400" data-testid="forgot-error">{error}</div>}
            <button
              type="submit" disabled={loading}
              data-testid="forgot-submit-button"
              className="w-full bg-white text-black hover:bg-zinc-200 disabled:opacity-50 rounded-lg px-4 py-2.5 font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send reset link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
