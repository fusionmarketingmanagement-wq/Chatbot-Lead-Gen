import { useState } from "react";
import ChatInterface from "./components/ChatInterface";
import { Lead } from "./types";
import { MessageSquareCode, ShieldCheck } from "lucide-react";

export default function App() {
  const handleNewLeadAdded = (newLead: Lead) => {
    console.log("[ClientTelemetry] Lead response transmitted successfully:", newLead);
    // Background transaction completed
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pt-6 pb-14 px-4 sm:px-6 lg:px-8 relative justify-center">
      {/* Decorative clean background mesh element */}
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1.5px,transparent_1.5px)] [background-size:20px_20px] pointer-events-none opacity-45"></div>

      {/* Main Container */}
      <div className="max-w-2xl w-full mx-auto relative z-10 flex flex-col justify-center">
        
        {/* Symmetrical Title Banner */}
        <header className="mb-8 pt-4 pb-4 text-center flex flex-col items-center justify-center gap-2 border-b border-slate-200">
          <div className="flex flex-col items-center gap-1.5 mb-1.5">
            <div className="w-12 h-12 border-4 border-slate-900 bg-slate-900 text-white flex items-center justify-center rounded-none shadow-sm flex-shrink-0">
              <MessageSquareCode className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="text-center mt-2 font-sans">
              <p className="text-[10px] uppercase tracking-[0.25em] text-indigo-600 font-semibold opacity-90 leading-none mb-1.5 font-sans">Corporate Consulting</p>
              <h1 className="font-serif text-3xl font-normal tracking-tight text-slate-900" id="app-title">
                Tailored <span className="font-bold underline decoration-indigo-200 underline-offset-4 decoration-3">Solutions.</span>
              </h1>
            </div>
          </div>
          <p className="text-sm text-slate-500 max-w-md font-sans tracking-wide leading-relaxed text-center">
            Answer a few quick questions to receive a custom-designed strategy proposal tailored specifically to your organization's goals.
          </p>
        </header>

        {/* Exclusive Focused Chat Interface (Main Stage) */}
        <main className="space-y-4" id="app-main-layout">
          <div className="flex items-center justify-between pb-1 font-sans">
            <h2 className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold font-sans">
              Interactive Assistant
            </h2>
            <span className="text-[10px] tracking-wider text-slate-400 flex items-center gap-1.5 font-sans">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" /> Confidential &amp; Encrypted
            </span>
          </div>
          
          <ChatInterface onLeadSubmitted={handleNewLeadAdded} />
        </main>

        {/* Informative Architectural Footer */}
        <footer className="mt-8 pt-6 border-t border-slate-200 text-center flex flex-col sm:flex-row items-center justify-center gap-4 text-[11px] text-slate-400 tracking-wide font-sans">
          <div className="text-slate-400">
            All submitted info is exclusively used for proposal generation. &copy; {new Date().getFullYear()} Consultation Group. All rights reserved.
          </div>
        </footer>

      </div>
    </div>
  );
}

