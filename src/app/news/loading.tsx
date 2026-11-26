export default function NewsLoading() {
  return (
    <div className="min-h-screen bg-slate-50 animate-pulse">
      <div className="bg-slate-900 h-44 w-full flex items-center">
        <div className="max-w-7xl mx-auto px-6 w-full space-y-3">
          <div className="h-4 w-32 bg-slate-800 rounded" />
          <div className="h-9 w-80 bg-slate-800 rounded-xl" />
          <div className="h-4 w-96 bg-slate-800 rounded" />
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="h-44 bg-slate-200" />
            <div className="p-5 space-y-3">
              <div className="h-4 w-24 bg-slate-200 rounded-full" />
              <div className="h-5 w-full bg-slate-200 rounded" />
              <div className="h-4 w-3/4 bg-slate-100 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
