export default function StatCard({ label, value, helper }) {
    return (
      <div className="rounded-2xl border bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-500">{label}</p>
        <h2 className="mt-2 text-3xl font-bold text-slate-900">{value}</h2>
        {helper ? <p className="mt-1 text-xs text-slate-400">{helper}</p> : null}
      </div>
    );
  }