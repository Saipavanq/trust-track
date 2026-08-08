'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { History, User, Clock, ShieldCheck } from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function AuditLogPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.get('/audit-logs')
      .then(res => setLogs(res.data))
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
                <History className="w-6 h-6 text-indigo-400" />
                Immutable System Audit Trail
              </h1>
              <p className="text-xs text-slate-400">
                Complete chronological log of user activities, document analyses, control tests, and remediation status updates.
              </p>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl glass-panel overflow-hidden">
            <div className="p-4 border-b border-slate-800 text-xs font-semibold text-slate-400">
              Audit Events ({logs.length})
            </div>

            {loading ? (
              <div className="p-12 text-center text-slate-400 text-xs">Loading audit trail...</div>
            ) : (
              <div className="divide-y divide-slate-800/80">
                {logs.map((log) => (
                  <div key={log.id} className="p-4 hover:bg-slate-800/30 transition-colors flex items-start justify-between text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-indigo-400 px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/20">
                          {log.action}
                        </span>
                        <span className="text-slate-300 font-medium">{log.entity_type}</span>
                        <span className="text-slate-500">by {log.user_email || 'System Engine'}</span>
                      </div>
                      <p className="text-slate-400">{log.details}</p>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 shrink-0">{log.timestamp}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
