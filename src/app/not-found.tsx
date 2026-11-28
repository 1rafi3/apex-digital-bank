import Link from "next/link";
import { Sparkles, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f7f5f2] dark:bg-[#090807] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#ea6a2a]/15 text-[#ea6a2a] flex items-center justify-center mb-4 border border-[#ea6a2a]/30">
        <Sparkles className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-extrabold text-stone-900 dark:text-white mb-2 font-mono">404</h1>
      <h2 className="text-lg font-semibold text-stone-700 dark:text-stone-300 mb-3">
        Page Not Found
      </h2>
      <p className="text-sm text-stone-500 dark:text-stone-400 max-w-md mb-6">
        The requested financial portal page or banking resource could not be found or has been moved.
      </p>
      <Link
        href="/login"
        className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-semibold text-sm transition-all shadow-lg inline-flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Sign In
      </Link>
    </div>
  );
}
