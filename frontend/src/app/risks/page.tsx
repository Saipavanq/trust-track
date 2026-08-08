'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import RiskMatrix5x5 from '@/components/RiskMatrix5x5';
import { 
  ShieldAlert, 
  Plus, 
  Filter, 
  AlertTriangle, 
  User, 
  Sliders 
} from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function RisksPage() {
  const [risks, setRisks] = useState<any[]>([]);
  const [matrixData, setMatrixData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState('ALL');

  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState('Access Control');
  const [newLikelihood, setNewLikelihood] = useState(3);
  const [newImpact, setNewImpact] = useState(4);
  const [newOwner, setNewOwner] = useState('SecOps Team');

  const fetchRisks = async () => {
    try {
      const [risksRes, matrixRes] = await Promise.all([
        apiClient.get('/risks'),
        apiClient.get('/risks/matrix')
      ]);
      setRisks(risksRes.data);
      setMatrixData(matrixRes.data.matrix || {});
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRisks();
  }, []);

  const handleCreateRisk = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/risks', {
        title: newTitle,
        description: newDesc,
        category: newCategory,
        likelihood: Number(newLikelihood),
        impact: Number(newImpact),
        owner: newOwner
      });
      setShowAddModal(false);
      setNewTitle('');
      setNewDesc('');
      await fetchRisks();
    } catch (e) {
      console.error(e);
    }
  };

  const filteredRisks = risks.filter((r) => {
    return severityFilter === 'ALL' || r.severity === severityFilter;
  });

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
                <ShieldAlert className="w-6 h-6 text-rose-400" />
                Enterprise Risk Management & Matrix
              </h1>
              <p className="text-xs text-slate-400">
                Deterministic Risk Engine (Risk Score = Likelihood × Impact). Categorized from LOW to CRITICAL.
              </p>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all shadow-md shadow-indigo-600/30 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Identify New Risk</span>
            </button>
          </div>

          {/* 5x5 Heatmap Matrix */}
          <RiskMatrix5x5 matrixData={matrixData} />

          {/* Risk Inventory Table */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl glass-panel overflow-hidden space-y-4">
            <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="text-sm font-bold text-slate-200">Identified Risks Inventory ({filteredRisks.length})</h3>

              <div className="flex items-center space-x-2">
                <Filter className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-xs text-slate-400">Severity:</span>
                {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((sev) => (
                  <button
                    key={sev}
                    onClick={() => setSeverityFilter(sev)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      severityFilter === sev
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
              {filteredRisks.map((risk) => (
                <div key={risk.id} className="p-5 bg-slate-900/80 border border-slate-800/90 rounded-2xl space-y-3 glass-panel-interactive">
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-bold text-slate-100 line-clamp-1">{risk.title}</span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded font-mono font-extrabold ${
                      risk.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                      risk.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' :
                      risk.severity === 'MEDIUM' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {risk.severity} ({risk.score})
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2">{risk.description}</p>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-2 border-t border-slate-800">
                    <div className="text-slate-400">Likelihood: <span className="text-slate-200 font-bold">{risk.likelihood}/5</span></div>
                    <div className="text-slate-400">Impact: <span className="text-slate-200 font-bold">{risk.impact}/5</span></div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Owner: {risk.owner || 'SecOps'}</span>
                    <span className="text-emerald-400 font-mono">Status: {risk.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* Add Risk Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-lg space-y-4">
            <h3 className="text-base font-bold text-white">Register New Enterprise Risk</h3>
            
            <form onSubmit={handleCreateRisk} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Risk Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Unauthenticated API Endpoints Exposure"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  placeholder="Describe impact..."
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Likelihood (1 to 5)</label>
                  <select
                    value={newLikelihood}
                    onChange={(e) => setNewLikelihood(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
                  >
                    <option value={1}>1 - Rare</option>
                    <option value={2}>2 - Unlikely</option>
                    <option value={3}>3 - Possible</option>
                    <option value={4}>4 - Likely</option>
                    <option value={5}>5 - Almost Certain</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Impact (1 to 5)</label>
                  <select
                    value={newImpact}
                    onChange={(e) => setNewImpact(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200"
                  >
                    <option value={1}>1 - Minimal</option>
                    <option value={2}>2 - Minor</option>
                    <option value={3}>3 - Moderate</option>
                    <option value={4}>4 - Major</option>
                    <option value={5}>5 - Severe</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
                >
                  Calculate & Save Risk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
