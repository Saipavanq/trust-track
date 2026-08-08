'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import ComplianceScoreWheel from '@/components/ComplianceScoreWheel';
import { 
  ShieldAlert, 
  AlertOctagon, 
  CheckCircle2, 
  Clock, 
  Wrench, 
  Play, 
  TrendingUp, 
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function DashboardPage() {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);

  const fetchSummary = async () => {
    try {
      const res = await apiClient.get('/compliance/summary');
      setSummary(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleRunAllTests = async () => {
    setVerifying(true);
    try {
      // Get all controls and test them sequentially
      const controlsRes = await apiClient.get('/controls');
      const controls = controlsRes.data;

      for (const ctl of controls) {
        await apiClient.post(`/controls/${ctl.id}/test`);
      }

      await fetchSummary();
    } catch (e) {
      console.error(e);
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-[#0B0F19]">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <div className="flex-1 flex items-center justify-center">
            <div className="flex items-center space-x-3 text-indigo-400">
              <div className="w-6 h-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm font-medium">Loading TrustGuard Executive Dashboard...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const metrics = summary?.score_metrics || {};
  const score = summary?.overall_score || 0;

  return (
    <div className="flex h-screen bg-[#0B0F19] overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header />

        <main className="p-8 space-y-8">
          {/* Executive Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 p-6 rounded-3xl glass-panel relative overflow-hidden">
            <div className="space-y-1 z-10">
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold text-white tracking-tight">Enterprise Compliance Posture</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  REAL-TIME VERIFIED
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Continuous Governance, Risk, and Control monitoring active. Policy requirements mapped to live evidence.
              </p>
            </div>

            <button
              onClick={handleRunAllTests}
              disabled={verifying}
              className="z-10 px-5 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-2xl text-xs font-bold flex items-center space-x-2.5 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer disabled:opacity-50"
            >
              {verifying ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Play className="w-4 h-4 fill-white" />
              )}
              <span>{verifying ? 'Executing Control Verifications...' : 'Run Automated Control Verification'}</span>
            </button>
          </div>

          {/* Core Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="p-5 bg-slate-900/60 border border-slate-800 rounded-2xl glass-panel space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Critical Risks</span>
                <div className="p-2 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                  <AlertOctagon className="w-4 h-4 text-rose-400" />
                </div>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-extrabold text-rose-400 font-mono">{metrics.critical_risks || 0}</span>
                <span className="text-xs text-slate-500">active items</span>
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                Requires CISO escalation
              </div>
            </div>

            <div className="p-5 bg-slate-900/60 border border-slate-800 rounded-2xl glass-panel space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">High Risks</span>
                <div className="p-2 bg-orange-500/10 border border-orange-500/20 rounded-xl">
                  <ShieldAlert className="w-4 h-4 text-orange-400" />
                </div>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-extrabold text-orange-400 font-mono">{metrics.high_risks || 0}</span>
                <span className="text-xs text-slate-500">identified</span>
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
                Mitigation controls active
              </div>
            </div>

            <div className="p-5 bg-slate-900/60 border border-slate-800 rounded-2xl glass-panel space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Failed / Partial Controls</span>
                <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-extrabold text-amber-300 font-mono">
                  {(metrics.failed_controls || 0) + (metrics.partial_controls || 0)}
                </span>
                <span className="text-xs text-slate-500">of {metrics.total_controls || 0} total</span>
              </div>
              <div className="text-[11px] text-slate-400">
                {metrics.failed_controls || 0} Failed | {metrics.partial_controls || 0} Partial
              </div>
            </div>

            <div className="p-5 bg-slate-900/60 border border-slate-800 rounded-2xl glass-panel space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Open Remediation Tasks</span>
                <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                  <Wrench className="w-4 h-4 text-indigo-400" />
                </div>
              </div>
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-extrabold text-indigo-300 font-mono">{metrics.open_remediations || 0}</span>
                <span className="text-xs text-slate-500">tasks</span>
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                Assigned to SecOps team
              </div>
            </div>
          </div>

          {/* Main Dashboard Body Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Compliance Wheel */}
            <div className="lg:col-span-1">
              <ComplianceScoreWheel
                score={score}
                passed={metrics.passed_controls || 0}
                partial={metrics.partial_controls || 0}
                failed={metrics.failed_controls || 0}
                total={metrics.total_controls || 0}
              />
            </div>

            {/* Framework Alignment & Activity Feed */}
            <div className="lg:col-span-2 space-y-6">
              {/* Framework Coverage */}
              <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl glass-panel space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-400" />
                    Regulatory Framework Alignment
                  </h3>
                  <span className="text-xs text-slate-500">ISO 27001, SOC 2, GDPR</span>
                </div>

                <div className="space-y-4">
                  {(summary?.frameworks || []).map((fw: any) => (
                    <div key={fw.framework_name} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-300">{fw.framework_name} ({fw.version})</span>
                        <span className="font-mono text-indigo-300 font-bold">{fw.score}% Covered</span>
                      </div>
                      <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full transition-all duration-700"
                          style={{ width: `${fw.score}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-500">
                        <span>{fw.covered_requirements} / {fw.total_requirements} requirements satisfied</span>
                        <span>Evidence Verified</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Audit Trail Events */}
              <div className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl glass-panel space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    Recent Compliance Events
                  </h3>
                  <span className="text-xs text-indigo-400 font-medium">Live Audit Log</span>
                </div>

                <div className="space-y-3">
                  {(summary?.recent_events || []).slice(0, 4).map((evt: any) => (
                    <div key={evt.id} className="p-3 bg-slate-800/40 border border-slate-800 rounded-xl flex items-start justify-between">
                      <div className="space-y-0.5">
                        <span className="text-xs font-semibold text-slate-200">{evt.action}</span>
                        <p className="text-[11px] text-slate-400">{evt.details}</p>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">{evt.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
