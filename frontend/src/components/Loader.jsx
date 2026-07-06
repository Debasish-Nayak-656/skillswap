const Loader = ({ full = false, label = 'Loading…' }) => (
  <div className={full ? 'flex h-screen w-full items-center justify-center' : 'flex items-center justify-center py-10'}>
    <div className="flex flex-col items-center gap-3">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
    </div>
  </div>
);

export default Loader;
