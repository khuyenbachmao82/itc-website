export default function ServiceDetailLoading() {
  return (
    <div className="min-h-screen bg-slate-50 animate-pulse">
      <div className="bg-slate-900 h-60 w-full flex items-center">
        <div className="max-w-7xl mx-auto px-6 w-full space-y-3">
          <div className="h-4 w-48 bg-slate-800 rounded" />
          <div className="h-10 w-2/3 bg-slate-800 rounded-xl" />
          <div className="h-5 w-1/2 bg-slate-800 rounded" />
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="h-72 bg-slate-200 rounded-2xl" />
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
            <div className="h-5 w-1/3 bg-slate-200 rounded" />
            <div className="h-4 w-full bg-slate-100 rounded" />
            <div className="h-4 w-5/6 bg-slate-100 rounded" />
            <div className="h-4 w-4/5 bg-slate-100 rounded" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-48 bg-white rounded-2xl border border-slate-200" />
          <div className="h-40 bg-slate-900/10 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
