import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Loader2, Sparkles, ArrowRight } from "lucide-react";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await register(name, email, password);
    setLoading(false);
    if (res.ok) navigate("/dashboard");
    else setError(res.error || "Could not create account");
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-sm page-fade-in">
        <Link to="/" className="inline-flex items-center gap-2 mb-10" data-testid="register-brand">
          <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center">
            <Sparkles className="w-4 h-4" strokeWidth={2} />
          </div>
          <span className="font-semibold tracking-tight text-lg" style={{ fontFamily: 'Outfit' }}>EvaOne</span>
        </Link>

        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-2" style={{ fontFamily: 'Outfit' }}>
          Create your account
        </h1>
        <p className="text-sm text-zinc-500 mb-8">Start your executive workspace in seconds.</p>

        <form onSubmit={submit} className="space-y-4" data-testid="register-form">
          <div>
            <label className="block text-xs uppercase tracking-[0.18em] text-zinc-500 mb-2 font-semibold">Name</label>
            <input
              type="text" required value={name} onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              data-testid="register-name-input"
              className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3.5 py-2.5 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30 transition-all"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.18em] text-zinc-500 mb-2 font-semibold">Email</label>
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              data-testid="register-email-input"
              className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3.5 py-2.5 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30 transition-all"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-[0.18em] text-zinc-500 mb-2 font-semibold">Password</label>
            <input
              type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              data-testid="register-password-input"
              className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3.5 py-2.5 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30 transition-all"
            />
          </div>

          {error && (
            <div className="text-sm text-red-400 bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2" data-testid="register-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            data-testid="register-submit-button"
            className="w-full bg-white text-black hover:bg-zinc-200 disabled:opacity-50 rounded-lg px-4 py-2.5 font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Create account <ArrowRight className="w-4 h-4" strokeWidth={2} /></>}
          </button>
        </form>

        <p className="text-sm text-zinc-500 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-white hover:underline" data-testid="register-login-link">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
