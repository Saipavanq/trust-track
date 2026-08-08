'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { FileSearch, Sparkles, Printer, Download, CheckCircle2, ShieldAlert } from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function ReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any | null>(null);

  const fetchReports = async () => {
    try {
      const res = await apiClient.get('/reports');
      setReports(res.data);
      if (res.data.length > 0 && !selectedReport) {
        setSelectedReport(res.data[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerateReport = async () => {
    setGenerating(true);
    try {
      const res = await apiClient.post('/reports/generate', {
        title: `Enterprise Compliance & Audit Report - ${new Date().toISOString().split('T')[0]}`
      });
      setSelectedReport(res.data);
      await fetchReports();
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  const reportData = selectedReport?.summary_json ? JSON.parse(selectedReport.summary_json) : null;

  return (
    <div className="flex h-screen bg-[#0B0F19] overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header />

        <main className="p-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
                <FileSearch className="w-6 h-6 text-indigo-400" />
                TrustGuard Audit & Compliance Reports
              </h1>
              <p className="text-xs text-slate-400">
                Generate auditable executive compliance reports summarizing policies, controls, evidence, and remediations.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleGenerateReport}
                disabled={generating}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all shadow-md shadow-indigo-600/30 cursor-pointer disabled:opacity-50"
              >
                {generating ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Audit Report</span>
                  </>
                )}
              </button>

              {selectedReport && (
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Report</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Reports List */}
            <div className="lg:col-span-1 bg-slate-900/60 border border-slate-800 rounded-2xl glass-panel p-4 space-y-3">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Report History ({reports.length})</h3>

              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {reports.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setSelectedReport(r)}
                    className={`w-full p-3 text-left rounded-xl border transition-all ${
                      selectedReport?.id === r.id
                        ? 'bg-indigo-600/20 border-indigo-500/40 text-white'
                        : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:bg-slate-800/40'
                    }`}
                  >
                    <p className="text-xs font-bold line-clamp-1">{r.title}</p>
                    <div className="flex justify-between items-center text-[10px] font-mono mt-1 text-slate-500">
                      <span>Score: {r.compliance_score}%</span>
                      <span>{r.created_at?.split('T')[0]}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Printable Report View */}
            <div className="lg:col-span-3 bg-slate-900/80 border border-slate-800 p-8 rounded-3xl glass-panel print:bg-white print:text-black space-y-6">
              {reportData ? (
                <div className="space-y-6">
                  {/* Report Header */}
                  <div className="border-b border-slate-800 pb-5 flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-extrabold text-white">{reportData.organization_name}</h2>
                      <p className="text-sm font-semibold text-indigo-400 mt-1">{selectedReport.title}</p>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">Generated: {reportData.generated_at}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-500 font-mono">Compliance Score</span>
                      <p className="text-3xl font-extrabold font-mono text-emerald-400">{reportData.compliance_score}%</p>
                    </div>
                  </div>

                  {/* Executive Conclusion */}
                  <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-1.5">
                    <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">1. Executive Summary</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{reportData.executive_conclusion}</p>
                  </div>

                  {/* Metrics Summary */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
                    <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800">
                      <p className="text-[10px] text-slate-500">Total Controls</p>
                      <p className="text-lg font-bold text-slate-200 font-mono">{reportData.metrics?.total_controls}</p>
                    </div>
                    <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                      <p className="text-[10px] text-emerald-400">Passed</p>
                      <p className="text-lg font-bold text-emerald-300 font-mono">{reportData.metrics?.passed_controls}</p>
                    </div>
                    <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
                      <p className="text-[10px] text-amber-400">Partial</p>
                      <p className="text-lg font-bold text-amber-300 font-mono">{reportData.metrics?.partial_controls}</p>
                    </div>
                    <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20">
                      <p className="text-[10px] text-rose-400">Failed</p>
                      <p className="text-lg font-bold text-rose-300 font-mono">{reportData.metrics?.failed_controls}</p>
                    </div>
                  </div>

                  {/* Failed Controls List */}
                  {reportData.failed_controls?.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider">2. Action Required: Failed & Partial Controls</h4>
                      <div className="divide-y divide-slate-800 bg-slate-950/80 rounded-2xl border border-slate-800">
                        {reportData.failed_controls.map((fc: any, i: number) => (
                          <div key={i} className="p-3 flex justify-between items-center text-xs">
                            <div>
                              <span className="font-mono font-bold text-indigo-300 mr-2">{fc.code}</span>
                              <span className="text-slate-200">{fc.name}</span>
                            </div>
                            <span className="font-mono text-amber-400 font-bold">{fc.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-12 text-center text-slate-500 text-xs">Select or generate an audit report.</div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
