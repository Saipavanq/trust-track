'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { 
  Sliders, 
  Play, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Plus, 
  ShieldCheck,
  Cpu
} from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function ControlsPage() {
  const [controls, setControls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResultModal, setTestResultModal] = useState<any | null>(null);

  const fetchControls = async () => {
    try {
      const res = await apiClient.get('/controls');
      setControls(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchControls();
  }, []);

  const handleTestControl = async (id: string) => {
    setTestingId(id);
    try {
      const res = await apiClient.post(`/controls/${id}/test`);
      setTestResultModal(res.data);
      await fetchControls();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Control test execution failed.');
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div className="flex h-screen bg-[#0B0F19] overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header />

        <main className="p-8 space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
                <Sliders className="w-6 h-6 text-indigo-400" />
                Continuous Control Verification Engine
              </h1>
              <p className="text-xs text-slate-400">
                Test controls continuously against operational systems (Mock IAM MFA, Employee LMS, Asset Scanner).
              </p>
            </div>
          </div>

          {/* Controls Inventory Table */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl glass-panel overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center text-xs font-semibold text-slate-400">
              <span>Active Control Framework ({controls.length} controls)</span>
              <span>Deterministic Pass / Partial / Fail Logic</span>
            </div>

            {loading ? (
              <div className="p-12 text-center text-slate-400 text-xs">Loading controls...</div>
            ) : controls.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-xs">No controls defined yet.</div>
            ) : (
              <div className="divide-y divide-slate-800/80">
                {controls.map((ctl) => (
                  <div key={ctl.id} className="p-5 hover:bg-slate-800/30 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 max-w-xl">
                      <div className="flex items-center space-x-3">
                        <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          {ctl.code}
                        </span>
                        <span className="font-bold text-sm text-slate-100">{ctl.name}</span>
                        <span className={`text-[10px] px-2.5 py-0.5 rounded font-mono font-extrabold ${
                          ctl.status === 'PASS' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          ctl.status === 'PARTIAL' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                          ctl.status === 'FAIL' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                          'bg-slate-800 text-slate-400'
                        }`}>
                          {ctl.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{ctl.description}</p>
                      
                      <div className="flex items-center space-x-4 text-[11px] text-slate-500 font-mono pt-1">
                        <span>Type: <strong className="text-slate-300">{ctl.control_type}</strong></span>
                        <span>Frequency: <strong className="text-slate-300">{ctl.frequency}</strong></span>
                        <span>Owner: <strong className="text-slate-300">{ctl.owner || 'SecOps'}</strong></span>
                        {ctl.integration_type && (
                          <span className="flex items-center gap-1 text-cyan-400">
                            <Cpu className="w-3 h-3" />
                            {ctl.integration_type}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 shrink-0">
                      <button
                        onClick={() => handleTestControl(ctl.id)}
                        disabled={testingId === ctl.id}
                        className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all shadow-md shadow-indigo-600/30 cursor-pointer disabled:opacity-50"
                      >
                        {testingId === ctl.id ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Verifying...</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-white" />
                            <span>Run Verification Test</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Test Result Modal */}
      {testResultModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-lg space-y-4 glass-panel">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-400" />
                Control Verification Execution Result
              </h3>
              <button 
                onClick={() => setTestResultModal(null)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Close
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                <span className="text-xs font-semibold text-slate-300">Status Evaluation:</span>
                <span className={`text-xs px-3 py-1 rounded font-mono font-extrabold ${
                  testResultModal.status === 'PASS' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                  testResultModal.status === 'PARTIAL' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                  'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}>
                  {testResultModal.status} ({testResultModal.score_percentage}%)
                </span>
              </div>

              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-indigo-400">Execution Summary</span>
                <p className="text-xs text-slate-300">{testResultModal.summary}</p>
              </div>

              {testResultModal.remediation_task_created && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl space-y-1">
                  <span className="text-[10px] uppercase font-bold text-rose-400 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Auto Remediation Task Created
                  </span>
                  <p className="text-xs text-rose-300">
                    Control failure or partial state automatically created a high-priority Remediation Task assigned to SecOps.
                  </p>
                </div>
              )}

              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Raw Operational Payload</span>
                <pre className="text-[11px] font-mono text-emerald-400 overflow-x-auto p-2 bg-slate-900 rounded-lg">
                  {JSON.stringify(testResultModal.details, null, 2)}
                </pre>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setTestResultModal(null)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold"
              >
                Acknowledge & Refresh Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
