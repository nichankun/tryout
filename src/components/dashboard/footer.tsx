export function DashboardFooter() {
  return (
    <footer className="border-t border-sky-100 bg-white py-4">
      <div className="mx-auto px-4 text-center md:px-6">
        <p className="text-xs text-slate-500">
          {new Date().getFullYear()} © <strong className="font-semibold text-slate-700">ASNPedia</strong>
        </p>
      </div>
    </footer>
  );
}
