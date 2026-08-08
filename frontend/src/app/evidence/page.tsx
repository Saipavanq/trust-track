'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { 
  FolderLock, 
  Upload, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  FileCode, 
  Search,
  ShieldCheck
} from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function EvidencePage() {
  const [evidence, setEvidence] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  const fetchEvidence = async () => {
    try {
      const res = await apiClient.get('/evidence');
      setEvidence(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvidence();
  }, []);

  const handleVerify = async (id: string, status: string) => {
    try {
      await apiClient.post(`/evidence/${id}/verify`, { status });
      await fetchEvidence();
      if (selectedItem?.id === id) {
        setSelectedItem({ ...selectedItem, status });
      }
    } catch (e) {
      console.error(e);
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
                <FolderLock className="w-6 h-6 text-indigo-400" />
                Immutable Evidence Repository
              </h1>
              <p className="text-xs text-slate-400">
                Auditable proof artifacts, SHA-256 checksums, and automated connector logs supporting compliance verification.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Evidence Inventory Table */}
            <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-2xl glass-panel overflow-hidden">
              <div className="p-4 border-b border-slate-800 flex justify-between items-center text-xs font-semibold text-slate-400">
                <span>Evidence Proof Artifacts ({evidence.length})</span>
                <span>Cryptographic SHA-256 Checksums</span>
              </div>

              {loading ? (
                <div className="p-12 text-center text-slate-400 text-xs">Loading evidence repository...</div>
              ) : (
                <div className="divide-y divide-slate-800/80">
                  {evidence.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      className={`p-4 hover:bg-slate-800/40 cursor-pointer transition-colors flex items-center justify-between ${
                        selectedItem?.id === item.id ? 'bg-indigo-600/10 border-l-4 border-indigo-500' : ''
                      }`}
                    >
                      <div className="space-y-1 pr-4">
                        <div className="flex items-center space-x-2">
                          <FileCode className="w-4 h-4 text-indigo-400" />
                          <span className="text-xs font-bold text-slate-200">{item.name}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-mono">Source: {item.source} | Type: {item.evidence_type}</p>
                      </div>

                      <div className="flex flex-col items-end space-y-1 shrink-0">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                          item.status === 'VERIFIED' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          item.status === 'PARTIAL' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                          'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}>
                          {item.status}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">{item.collected_at?.split('T')[0]}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Evidence Detail Drawer */}
            <div className="lg:col-span-1 bg-slate-900/60 border border-slate-800 p-6 rounded-2xl glass-panel space-y-4">
              {selectedItem ? (
                <div className="space-y-4">
                  <div className="border-b border-slate-800 pb-3">
                    <h3 className="text-sm font-bold text-slate-100">{selectedItem.name}</h3>
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5">SHA-256: {selectedItem.hash_checksum?.substring(0, 24)}...</p>
                  </div>

                  <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase">Evidence Notes & Summary</span>
                    <p className="text-xs text-slate-300">{selectedItem.notes || 'Automated evidence collected by TrustGuard Connector.'}</p>
                  </div>

                  {selectedItem.data_payload && (
                    <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Stored Payload</span>
                      <pre className="text-[11px] font-mono text-emerald-400 bg-slate-900 p-2 rounded max-h-48 overflow-y-auto">
                        {selectedItem.data_payload}
                      </pre>
                    </div>
                  )}

                  <div className="pt-2 flex items-center space-x-2">
                    <button
                      onClick={() => handleVerify(selectedItem.id, 'VERIFIED')}
                      className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold"
                    >
                      Verify Evidence
                    </button>
                    <button
                      onClick={() => handleVerify(selectedItem.id, 'FAILED')}
                      className="flex-1 py-2 bg-rose-600/30 text-rose-300 hover:bg-rose-600/50 rounded-xl text-xs font-semibold"
                    >
                      Reject Proof
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-500 text-xs">
                  Select an evidence proof item on the left to review payload, checksum, and verification state.
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
