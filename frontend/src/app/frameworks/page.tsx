'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { Layers, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function FrameworksPage() {
  const [frameworks, setFrameworks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.get('/compliance/frameworks')
      .then(res => setFrameworks(res.data))
      .catch(e => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex h-screen bg-[#0B0F19] overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header />

        <main className="p-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
                <Layers className="w-6 h-6 text-indigo-400" />
                Cross-Compliance Regulatory Frameworks
              </h1>
              <p className="text-xs text-slate-400">
                Automated mapping of extracted document requirements and evidence to ISO 27001, SOC 2, and GDPR standards.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {frameworks.map((fw) => (
              <div key={fw.framework_name} className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl glass-panel space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-100">{fw.framework_name}</h3>
                    <p className="text-xs text-slate-400">Version: {fw.version}</p>
                  </div>
                  <span className="text-2xl font-extrabold text-indigo-400 font-mono">{fw.score}%</span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Coverage Progress</span>
                    <span>{fw.covered_requirements} / {fw.total_requirements} Requirements Satisfied</span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                      style={{ width: `${fw.score}%` }}
                    ></div>
                  </div>
                </div>

                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-xs text-slate-400 flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Real-time evidence verification active for all mapped controls.</span>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
