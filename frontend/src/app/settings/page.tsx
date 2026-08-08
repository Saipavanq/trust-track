'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { Settings, Cpu, ShieldCheck, Key, RefreshCw } from 'lucide-react';

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="flex h-screen bg-[#0B0F19] overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header />

        <main className="p-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
                <Settings className="w-6 h-6 text-indigo-400" />
                Settings & Operational Connectors
              </h1>
              <p className="text-xs text-slate-400">
                Configure AI API keys, mock integration endpoints, and organizational compliance parameters.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Operational System Connectors */}
            <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl glass-panel space-y-4">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                Operational System Connectors
              </h3>

              <div className="space-y-3">
                <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-200">Okta / Azure AD IAM Connector</span>
                    <p className="text-[11px] text-slate-500 font-mono">GET /api/v1/integrations/mock/iam</p>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold">ACTIVE</span>
                </div>

                <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-200">KnowBe4 LMS Training Connector</span>
                    <p className="text-[11px] text-slate-500 font-mono">GET /api/v1/integrations/mock/training</p>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold">ACTIVE</span>
                </div>

                <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-200">Qualys / AWS Inspector Asset Scanner</span>
                    <p className="text-[11px] text-slate-500 font-mono">GET /api/v1/integrations/mock/assets</p>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold">ACTIVE</span>
                </div>
              </div>
            </div>

            {/* AI Provider Config */}
            <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl glass-panel space-y-4">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Key className="w-4 h-4 text-indigo-400" />
                Gemini AI Engine Configuration
              </h3>

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Gemini API Key (Backend Env Override)</label>
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    If key is not specified, TrustGuard uses built-in high-accuracy heuristic requirement parsing so zero setup is required.
                  </p>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
                >
                  {saved ? 'Saved Configuration!' : 'Save Integration Config'}
                </button>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
