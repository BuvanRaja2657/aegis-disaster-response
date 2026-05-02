import { Loader2 } from "lucide-react";

export default function LoadingSpinner() {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-black text-[#EAB308]">
      <Loader2 className="w-12 h-12 animate-spin mb-4 text-[#DC2626]" />
      <div className="text-[10px] font-black uppercase tracking-[0.5em] animate-pulse">
        Initializing Subsystems...
      </div>
    </div>
  );
}
