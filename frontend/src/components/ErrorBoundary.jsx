import React from "react";
import { AlertTriangle } from "lucide-react";

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[9999] bg-black text-white flex flex-col items-center justify-center p-10 font-sans">
          <AlertTriangle className="w-24 h-24 text-[#DC2626] mb-8 animate-pulse" />
          <h1 className="text-4xl font-black uppercase tracking-widest text-[#DC2626] mb-4 text-center">System Error</h1>
          <p className="text-[#EAB308] text-sm font-bold uppercase tracking-widest mb-8 text-center max-w-lg">
            A critical fault occurred in the tactical UI rendering thread. 
            <br/><br/>
            <span className="text-zinc-500 font-mono text-xs lowercase">{this.state.error?.toString()}</span>
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="px-8 py-4 bg-[#DC2626] text-white rounded-none border-2 border-[#DC2626] hover:bg-transparent hover:text-[#DC2626] font-black uppercase tracking-widest text-xs transition-all"
          >
            Reboot Node
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
