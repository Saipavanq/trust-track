'use client';

interface ScoreWheelProps {
  score: number;
  passed: number;
  partial: number;
  failed: number;
  total: number;
}

export default function ComplianceScoreWheel({ score, passed, partial, failed, total }: ScoreWheelProps) {
  const strokeDasharray = 283; // 2 * PI * r (r=45)
  const strokeDashoffset = strokeDasharray - (strokeDasharray * score) / 100;

  const getScoreColor = (val: number) => {
    if (val >= 85) return 'text-emerald-400 stroke-emerald-400';
    if (val >= 70) return 'text-amber-400 stroke-amber-400';
    return 'text-rose-500 stroke-rose-500';
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-slate-900/60 border border-slate-800/80 rounded-2xl glass-panel relative overflow-hidden">
      <div className="text-center mb-4">
        <h3 className="text-sm font-semibold text-slate-300 tracking-wide uppercase">Overall Compliance Score</h3>
        <p className="text-xs text-slate-500">Calculated deterministically from active control verifications</p>
      </div>

      <div className="relative w-44 h-44 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            className="stroke-slate-800"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            className={`transition-all duration-1000 ease-out ${getScoreColor(score)}`}
            strokeWidth="8"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`text-4xl font-extrabold font-mono tracking-tight ${getScoreColor(score)}`}>
            {score}%
          </span>
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mt-0.5">
            {score >= 85 ? 'STRONG TRUST' : score >= 70 ? 'PARTIAL TRUST' : 'CRITICAL RISK'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 w-full mt-6 text-center">
        <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
          <p className="text-[10px] text-emerald-400 font-medium uppercase">Passed</p>
          <p className="text-lg font-bold text-emerald-300 font-mono">{passed}</p>
        </div>
        <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl">
          <p className="text-[10px] text-amber-400 font-medium uppercase">Partial</p>
          <p className="text-lg font-bold text-amber-300 font-mono">{partial}</p>
        </div>
        <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl">
          <p className="text-[10px] text-rose-400 font-medium uppercase">Failed</p>
          <p className="text-lg font-bold text-rose-300 font-mono">{failed}</p>
        </div>
      </div>
    </div>
  );
}
