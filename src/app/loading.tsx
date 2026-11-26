export default function HomeLoading() {
  return (
    <div className="min-h-screen bg-slate-50 animate-pulse">
      {/* Topbar + Header skeleton */}
      <div className="bg-slate-900 h-9 w-full" />
      <div className="bg-white border-b border-slate-200 h-16 w-full px-6 flex items-center justify-between max-w-7xl mx-auto">
        <div className="h-8 w-36 bg-slate-200 rounded-lg" />
        <div className="hidden md:flex gap-6">
          <div className="h-4 w-16 bg-slate-200 rounded" />
          <div className="h-4 w-20 bg-slate-200 rounded" />
          <div className="h-4 w-16 bg-slate-200 rounded" />
          <div className="h-4 w-20 bg-slate-200 rounded" />
        </div>
        <div className="h-9 w-28 bg-cyan-600/30 rounded-xl" />
      </div>

      {/* Hero skeleton */}
      <div className="bg-slate-900 h-[440px] w-full flex items-center">
        <div className="max-w-7xl mx-auto px-6 w-full space-y-4">
          <div className="h-6 w-48 bg-slate-800 rounded-full" />
          <div className="h-12 w-3/4 max-w-2xl bg-slate-800 rounded-xl" />
          <div className="h-5 w-1/2 max-w-xl bg-slate-800 rounded-lg" />
          <div className="flex gap-3 pt-4">
            <div className="h-11 w-40 bg-cyan-600/40 rounded-xl" />
            <div className="h-11 w-40 bg-slate-800 rounded-xl" />
          </div>
        </div>
      </div>

      {/* Quick Tracking Bar skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-12">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-6 space-y-4">
          <div className="flex gap-3">
            <div className="h-10 w-52 bg-slate-200 rounded-2xl" />
            <div className="h-10 w-40 bg-slate-100 rounded-2xl" />
            <div className="h-10 w-40 bg-slate-100 rounded-2xl" />
          </div>
          <div className="h-12 w-full bg-slate-100 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
