"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#f7f5f2] dark:bg-[#090807] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center mb-4 border border-rose-500/25">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <h1 className="text-xl font-bold text-stone-900 dark:text-white mb-2">
        Something went wrong
      </h1>
      <p className="text-sm text-stone-500 dark:text-stone-400 max-w-md mb-6">
        An unexpected error occurred while loading this view. You can attempt to refresh the component.
      </p>
      <button
        onClick={() => reset()}
        className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-semibold text-sm transition-all shadow-lg inline-flex items-center gap-2"
      >
        <RefreshCw className="w-4 h-4" />
        Try Again
      </button>
    </div>
  );
}
