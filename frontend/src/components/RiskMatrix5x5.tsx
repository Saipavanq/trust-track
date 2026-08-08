'use client';

import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';

interface RiskItem {
  id: string;
  title: string;
  score: number;
  severity: string;
  owner?: string;
}

interface RiskMatrixProps {
  matrixData: Record<string, RiskItem[]>;
  onCellClick?: (likelihood: number, impact: number, risks: RiskItem[]) => void;
}

export default function RiskMatrix5x5({ matrixData, onCellClick }: RiskMatrixProps) {
  const [selectedCell, setSelectedCell] = useState<{ l: number; i: number; risks: RiskItem[] } | null>(null);

  const getCellColor = (l: number, i: number, count: number) => {
    const score = l * i;
    if (score >= 17) {
      return count > 0 
        ? 'bg-rose-950/80 border-rose-500/60 text-rose-300 shadow-lg shadow-rose-900/30' 
        : 'bg-rose-950/30 border-rose-900/30 text-slate-600 hover:bg-rose-900/40';
    }
    if (score >= 10) {
      return count > 0 
        ? 'bg-orange-950/80 border-orange-500/60 text-orange-300 shadow-lg shadow-orange-900/30' 
        : 'bg-orange-950/30 border-orange-900/30 text-slate-600 hover:bg-orange-900/40';
    }
    if (score >= 5) {
      return count > 0 
        ? 'bg-amber-950/80 border-amber-500/60 text-amber-300 shadow-lg shadow-amber-900/30' 
        : 'bg-amber-950/30 border-amber-900/30 text-slate-600 hover:bg-amber-900/40';
    }
    return count > 0 
      ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300 shadow-lg shadow-emerald-900/30' 
      : 'bg-emerald-950/30 border-emerald-900/30 text-slate-600 hover:bg-emerald-900/40';
  };

  const handleSelect = (l: number, i: number) => {
    const key = `${l}_${i}`;
    const cellRisks = matrixData[key] || [];
    setSelectedCell({ l, i, risks: cellRisks });
    if (onCellClick) {
      onCellClick(l, i, cellRisks);
    }
  };

  const impactLabels = ['5 - Severe', '4 - Major', '3 - Moderate', '2 - Minor', '1 - Minimal'];
  const likelihoodLabels = ['1 - Rare', '2 - Unlikely', '3 - Possible', '4 - Likely', '5 - Almost Certain'];

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-2xl glass-panel">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-indigo-400" />
              Interactive 5×5 Enterprise Risk Heatmap
            </h3>
            <p className="text-xs text-slate-400">Risk Score = Likelihood (1–5) × Impact (1–5)</p>
          </div>
          <div className="flex items-center space-x-3 text-xs font-medium">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-rose-500"></span> Critical (17-25)</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-orange-500"></span> High (10-16)</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-500"></span> Medium (5-9)</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500"></span> Low (1-4)</span>
          </div>
        </div>

        {/* Matrix Table */}
        <div className="grid grid-cols-6 gap-2">
          {/* Top Left Header */}
          <div className="flex items-center justify-center p-2 text-xs font-bold text-slate-500 uppercase tracking-wider text-right pr-2">
            Impact \ Likelihood
          </div>

          {/* Likelihood Headers */}
          {likelihoodLabels.map((lLabel, idx) => (
            <div key={idx} className="text-center p-2 text-xs font-semibold text-slate-400 bg-slate-800/40 rounded-lg">
              {lLabel}
            </div>
          ))}

          {/* Rows by Impact (5 down to 1) */}
          {[5, 4, 3, 2, 1].map((impactVal) => (
            <div key={impactVal} className="contents">
              {/* Row Header (Impact) */}
              <div className="flex items-center justify-end pr-3 text-xs font-semibold text-slate-400 bg-slate-800/40 rounded-lg">
                {impactLabels[5 - impactVal]}
              </div>

              {/* 5 Cells for Likelihood 1 to 5 */}
              {[1, 2, 3, 4, 5].map((lVal) => {
                const key = `${lVal}_${impactVal}`;
                const risksInCell = matrixData[key] || [];
                const isSelected = selectedCell?.l === lVal && selectedCell?.i === impactVal;

                return (
                  <button
                    key={key}
                    onClick={() => handleSelect(lVal, impactVal)}
                    className={`h-16 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer relative ${getCellColor(
                      lVal,
                      impactVal,
                      risksInCell.length
                    )} ${isSelected ? 'ring-2 ring-indigo-400 scale-[1.03]' : ''}`}
                  >
                    <span className="text-xs font-mono font-bold">{lVal * impactVal}</span>
                    {risksInCell.length > 0 ? (
                      <span className="mt-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-slate-900/80 border border-slate-700">
                        {risksInCell.length} {risksInCell.length === 1 ? 'risk' : 'risks'}
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-500 opacity-60">0</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Selected Cell Risk Drawer / List */}
      {selectedCell && (
        <div className="bg-slate-900/80 border border-indigo-500/30 p-5 rounded-2xl glass-panel">
          <h4 className="text-sm font-bold text-indigo-300 mb-3 flex items-center justify-between">
            <span>
              Risks in Cell [Likelihood: {selectedCell.l}, Impact: {selectedCell.i}] — Score: {selectedCell.l * selectedCell.i}
            </span>
            <button 
              onClick={() => setSelectedCell(null)}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              Close Filter
            </button>
          </h4>

          {selectedCell.risks.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No risks identified at this specific likelihood and impact level.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {selectedCell.risks.map((r) => (
                <div key={r.id} className="p-3 bg-slate-800/60 border border-slate-700 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">{r.title}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                      r.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                      r.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' :
                      r.severity === 'MEDIUM' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {r.severity} ({r.score})
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">Owner: {r.owner || 'Security Team'}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
