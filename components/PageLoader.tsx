import { Loader } from "lucide-react";

/**
 * Simple loading screen
 */
export default function PageLoader() {
  return (
    <div className="flex min-h-[50vh] w-full items-center justify-center text-slate-500">
      <Loader className="animate-spin" aria-label="Loading" />
    </div>
  );
}
