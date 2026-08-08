'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { 
  Wrench, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  User, 
  CheckSquare,
  Sparkles
} from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function RemediationPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      const res = await apiClient.get('/remediation');
      setTasks(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleUpdateStatus = async (taskId: string, newStatus: string) => {
    try {
      await apiClient.put(`/remediation/${taskId}`, { status: newStatus });
      await fetchTasks();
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
                <Wrench className="w-6 h-6 text-indigo-400" />
                Automated Remediation Engine
              </h1>
              <p className="text-xs text-slate-400">
                Remediation tasks automatically triggered when continuous control verifications yield Partial or Fail status.
              </p>
            </div>
          </div>

          {/* Remediation Task Board */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {['OPEN', 'IN_PROGRESS', 'RESOLVED'].map((colStatus) => {
              const colTasks = tasks.filter((t) => 
                colStatus === 'RESOLVED' ? ['RESOLVED', 'CLOSED', 'ACCEPTED_RISK'].includes(t.status) : t.status === colStatus
              );

              return (
                <div key={colStatus} className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl glass-panel space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-xs font-bold text-slate-300 tracking-wider uppercase flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${
                        colStatus === 'OPEN' ? 'bg-rose-500' :
                        colStatus === 'IN_PROGRESS' ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}></span>
                      {colStatus.replace('_', ' ')} ({colTasks.length})
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {colTasks.length === 0 ? (
                      <p className="text-xs text-slate-500 italic p-3 text-center">No tasks in this column.</p>
                    ) : (
                      colTasks.map((t) => (
                        <div key={t.id} className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
                          <div className="flex items-start justify-between">
                            <span className="text-xs font-bold text-slate-100">{t.title}</span>
                            <span className={`text-[9px] px-2 py-0.5 rounded font-mono font-bold ${
                              t.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                              'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            }`}>
                              {t.severity}
                            </span>
                          </div>

                          <p className="text-xs text-slate-400 leading-relaxed">{t.description}</p>

                          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                            <span className="text-[10px] text-slate-500 font-mono">Due: {t.due_date?.split('T')[0] || '7 days'}</span>

                            {colStatus !== 'RESOLVED' && (
                              <button
                                onClick={() => handleUpdateStatus(t.id, colStatus === 'OPEN' ? 'IN_PROGRESS' : 'RESOLVED')}
                                className="px-2.5 py-1 bg-indigo-600/30 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 rounded-lg text-[10px] font-semibold transition-all cursor-pointer"
                              >
                                {colStatus === 'OPEN' ? 'Start Progress' : 'Mark Resolved'}
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
