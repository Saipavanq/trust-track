'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { 
  ListTodo, 
  Search, 
  Filter, 
  Quote, 
  ShieldAlert, 
  Sliders,
  Sparkles
} from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function RequirementsPage() {
  const [requirements, setRequirements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [activeReq, setActiveReq] = useState<any | null>(null);

  useEffect(() => {
    fetchRequirements();
  }, []);

  const fetchRequirements = async () => {
    try {
      const res = await apiClient.get('/requirements');
      setRequirements(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectReq = async (id: string) => {
    try {
      const res = await apiClient.get(`/requirements/${id}`);
      setActiveReq(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const categories = ['ALL', ...Array.from(new Set(requirements.map((r) => r.category)))];

  const filteredRequirements = requirements.filter((r) => {
    const matchesSearch = r.title.toLowerCase().includes(search.toLowerCase()) || r.code?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || r.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex h-screen bg-[#0B0F19] overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header />

        <main className="p-8 space-y-8">
          {/* Header & Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
                <ListTodo className="w-6 h-6 text-indigo-400" />
                Compliance Requirements Directory
              </h1>
              <p className="text-xs text-slate-400">
                Extracted policy requirements linked to regulatory frameworks (ISO 27001, SOC 2, GDPR)
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search requirements..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 w-64"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>Category: {c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Requirements Table */}
            <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-2xl glass-panel overflow-hidden">
              <div className="p-4 border-b border-slate-800 flex justify-between items-center text-xs font-semibold text-slate-400">
                <span>Requirements ({filteredRequirements.length})</span>
                <span>Click item for deep details</span>
              </div>

              <div className="divide-y divide-slate-800/80 max-h-[600px] overflow-y-auto">
                {filteredRequirements.map((req) => (
                  <button
                    key={req.id}
                    onClick={() => handleSelectReq(req.id)}
                    className={`w-full p-4 text-left hover:bg-slate-800/40 transition-colors flex items-start justify-between ${
                      activeReq?.id === req.id ? 'bg-indigo-600/10 border-l-4 border-indigo-500' : ''
                    }`}
                  >
                    <div className="space-y-1 pr-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-[11px] font-mono font-bold text-indigo-400">{req.code || 'REQ'}</span>
                        <span className="text-xs font-bold text-slate-200">{req.title}</span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-1">{req.description}</p>
                    </div>

                    <div className="flex flex-col items-end space-y-1 shrink-0">
                      <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                        req.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                        req.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' :
                        'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        {req.severity}
                      </span>
                      <span className="text-[10px] text-slate-500">{req.category}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Requirement Detail Drawer */}
            <div className="lg:col-span-1 bg-slate-900/60 border border-slate-800 p-6 rounded-2xl glass-panel space-y-5">
              {activeReq ? (
                <div className="space-y-5">
                  <div className="border-b border-slate-800 pb-4">
                    <span className="text-xs font-mono font-bold text-indigo-400">{activeReq.code}</span>
                    <h3 className="text-base font-bold text-slate-100 mt-1">{activeReq.title}</h3>
                    <p className="text-xs text-slate-400 mt-1">Source Document: {activeReq.document_name}</p>
                  </div>

                  {/* Source Quote */}
                  <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                      <Quote className="w-3.5 h-3.5" /> Source Document Text
                    </span>
                    <p className="text-xs font-mono text-slate-300 italic pl-2 border-l-2 border-indigo-500">
                      "{activeReq.source_text}"
                    </p>
                  </div>

                  {/* Linked Risks */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-orange-400" />
                      Linked Identified Risks ({activeReq.linked_risks?.length || 0})
                    </h4>
                    {activeReq.linked_risks?.map((r: any) => (
                      <div key={r.id} className="p-2.5 bg-slate-800/50 rounded-lg text-xs flex justify-between items-center">
                        <span className="text-slate-200">{r.title}</span>
                        <span className="font-mono text-rose-400 font-bold">Score: {r.score}</span>
                      </div>
                    ))}
                  </div>

                  {/* Linked Controls */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-indigo-400" />
                      Linked Controls ({activeReq.linked_controls?.length || 0})
                    </h4>
                    {activeReq.linked_controls?.map((c: any) => (
                      <div key={c.id} className="p-2.5 bg-slate-800/50 rounded-lg text-xs flex justify-between items-center">
                        <div>
                          <span className="font-mono font-bold text-indigo-300">{c.code}</span>
                          <p className="text-slate-300">{c.name}</p>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                          c.status === 'PASS' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          c.status === 'PARTIAL' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                          c.status === 'FAIL' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                          'bg-slate-800 text-slate-400'
                        }`}>
                          {c.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-500 text-xs">
                  Select a requirement on the left to inspect original text quote, linked risks, and mapped controls.
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
