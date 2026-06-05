import { Loader2 } from "lucide-react";

export function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-5 h-5 animate-spin text-zinc-500" strokeWidth={1.5} />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="border border-dashed border-white/10 rounded-2xl py-16 px-6 flex flex-col items-center justify-center text-center">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
          <Icon className="w-5 h-5 text-zinc-400" strokeWidth={1.5} />
        </div>
      )}
      <h3 className="text-base font-medium text-white mb-1" style={{ fontFamily: 'Outfit' }}>{title}</h3>
      {subtitle && <p className="text-sm text-zinc-500 max-w-sm">{subtitle}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
