import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Users, FolderKanban, CheckSquare, FileText, BrainCircuit } from "lucide-react";

const FEATURES = [
  { icon: Users, title: "Boardroom AI", desc: "Counsel from CEO/COO/CFO/CTO/CMO personas, on demand." },
  { icon: FolderKanban, title: "Projects", desc: "Organize initiatives with clean, focused workspaces." },
  { icon: CheckSquare, title: "Tasks", desc: "Prioritize, schedule, and ship — without the bloat." },
  { icon: FileText, title: "Documents", desc: "Capture notes and briefs in folders that make sense." },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white relative overflow-x-hidden">
      <img
        src="https://images.unsplash.com/photo-1567095751004-aa51a2690368?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzN8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMGRhcmslMjBwcmVtaXVtJTIwdGV4dHVyZXxlbnwwfHx8fDE3ODA3MDA4NjN8MA&ixlib=rb-4.1.0&q=85"
        alt=""
        className="absolute -z-10 top-0 right-0 w-[600px] h-[600px] object-cover opacity-20 blur-3xl"
      />
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-[#0A0A0A]/70 border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2" data-testid="landing-brand">
            <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center">
              <Sparkles className="w-4 h-4" strokeWidth={2} />
            </div>
            <span className="font-semibold tracking-tight text-lg" style={{ fontFamily: 'Outfit' }}>EvaOne</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login" data-testid="landing-signin" className="text-sm text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg transition-colors">Sign in</Link>
            <Link to="/register" data-testid="landing-getstarted" className="text-sm bg-white text-black hover:bg-zinc-200 px-4 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5">
              Get started <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-6 pt-24 pb-20 page-fade-in">
        <div className="text-xs uppercase tracking-[0.22em] text-zinc-500 mb-6">An AI Executive Operating System</div>
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tighter leading-[0.95] max-w-3xl" style={{ fontFamily: 'Outfit' }}>
          Your executive team,<br />in a single workspace.
        </h1>
        <p className="mt-8 text-zinc-400 text-lg max-w-xl leading-relaxed">
          EvaOne combines projects, tasks, documents, and a virtual boardroom of CEO/COO/CFO/CTO/CMO personas — built for fast, calm execution.
        </p>
        <div className="mt-10 flex gap-3">
          <Link to="/register" data-testid="hero-cta-register"
            className="bg-white text-black hover:bg-zinc-200 px-5 py-3 rounded-lg font-medium flex items-center gap-2 active:scale-[0.98] transition-all">
            Start free <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </Link>
          <Link to="/login" data-testid="hero-cta-login"
            className="border border-white/10 hover:border-white/20 hover:bg-white/5 px-5 py-3 rounded-lg font-medium transition-all">
            Sign in
          </Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 stagger">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-[#121212] border border-white/10 hover:border-white/20 rounded-xl p-6 card-hover">
              <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center mb-4">
                <Icon className="w-4 h-4 text-white" strokeWidth={1.5} />
              </div>
              <h3 className="text-base font-medium text-white mb-1.5" style={{ fontFamily: 'Outfit' }}>{title}</h3>
              <p className="text-sm text-zinc-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="bg-[#121212] border border-white/10 rounded-2xl p-10 md:p-14 relative overflow-hidden">
          <BrainCircuit className="absolute -right-8 -bottom-8 w-56 h-56 text-white/5" strokeWidth={1} />
          <div className="relative">
            <div className="text-xs uppercase tracking-[0.2em] text-zinc-500 mb-4">Why EvaOne</div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight max-w-2xl" style={{ fontFamily: 'Outfit' }}>
              Built for operators who think in systems, not screens.
            </h2>
            <p className="mt-4 text-zinc-400 max-w-xl leading-relaxed">
              Dark, calm, and fast. EvaOne is a focused environment for the work that compounds — strategic thinking, decisive execution, and clean documentation.
            </p>
            <Link to="/register" data-testid="footer-cta"
              className="inline-flex mt-8 bg-white text-black hover:bg-zinc-200 px-5 py-3 rounded-lg font-medium items-center gap-2 active:scale-[0.98] transition-all">
              Get started <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-8 text-xs text-zinc-600 flex items-center justify-between">
          <div>© {new Date().getFullYear()} EvaOne. All rights reserved.</div>
          <div>v1.0 MVP</div>
        </div>
      </footer>
    </div>
  );
}
