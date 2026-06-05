import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Loader2, Sparkles, ArrowRight } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (res.ok) navigate("/dashboard");
    else setError(res.error || "Login failed");
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex">
      {/* Left: form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-sm page-fade-in">
          <Link to="/" className="inline-flex items-center gap-2 mb-10" data-testid="login-brand">
            <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center">
              <Sparkles className="w-4 h-4" strokeWidth={2} />
            </div>
            <span className="font-semibold tracking-tight text-lg" style={{ fontFamily: 'Outfit' }}>EvaOne</span>
          </Link>

          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-2" style={{ fontFamily: 'Outfit' }}>
            Welcome back
          </h1>
          <p className="text-sm text-zinc-500 mb-8">Sign in to your executive workspace.</p>

          <form onSubmit={submit} className="space-y-4" data-testid="login-form">
            <div>
              <label className="block text-xs uppercase tracking-[0.18em] text-zinc-500 mb-2 font-semibold">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                data-testid="login-email-input"
                className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3.5 py-2.5 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30 transition-all"
              />
            </div>
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <label className="block text-xs uppercase tracking-[0.18em] text-zinc-500 font-semibold">Password</label>
                <Link to="/forgot-password" className="text-xs text-zinc-500 hover:text-white transition-colors" data-testid="login-forgot-link">
                  Forgot?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                data-testid="login-password-input"
                className="w-full bg-[#0A0A0A] border border-white/10 rounded-lg px-3.5 py-2.5 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none focus:ring-1 focus:ring-white/30 transition-all"
              />
            </div>

            {error && (
              <div className="text-sm text-red-400 bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2" data-testid="login-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              data-testid="login-submit-button"
              className="w-full bg-white text-black hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg px-4 py-2.5 font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Sign in <ArrowRight className="w-4 h-4" strokeWidth={2} /></>}
            </button>
          </form>

          <p className="text-sm text-zinc-500 mt-6">
            New to EvaOne?{" "}
            <Link to="/register" className="text-white hover:underline" data-testid="login-register-link">
              Create an account
            </Link>
          </p>

          <div className="mt-10 text-xs text-zinc-600">
            Demo: admin@evaone.ai / admin123
          </div>
        </div>
      </div>

      {/* Right: visual */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden border-l border-white/5">
        <img
          src="https://images.unsplash.com/photo-1710438399422-2fca27686bcd?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzN8MHwxfHNlYXJjaHwyfHxhYnN0cmFjdCUyMGRhcmslMjBwcmVtaXVtJTIwdGV4dHVyZXxlbnwwfHx8fDE3ODA3MDA4NjN8MA&ixlib=rb-4.1.0&q=85"
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#0A0A0A] via-[#0A0A0A]/60 to-transparent" />
        <div className="relative z-10 flex flex-col justify-end p-12 max-w-lg">
          <div className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-3">An AI Executive OS</div>
          <h2 className="text-4xl font-semibold tracking-tight mb-4" style={{ fontFamily: 'Outfit' }}>
            Think, plan, and execute — in one workspace.
          </h2>
          <p className="text-zinc-400 text-sm leading-relaxed">
            EvaOne unifies your projects, tasks, documents, and a virtual executive boardroom into a calm, focused interface designed to compound your decisions.
          </p>
        </div>
      </div>
    </div>
  );
}
