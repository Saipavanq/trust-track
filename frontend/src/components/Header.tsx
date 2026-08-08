'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Shield, Bell, Upload, RefreshCw, UserCheck } from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function Header() {
  const [user, setUser] = useState<{ full_name: string; email: string; role: string } | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('trustguard_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error(e);
      }
    } else {
      // Fetch /me
      apiClient.get('/auth/me')
        .then(res => {
          setUser(res.data);
          localStorage.setItem('trustguard_user', JSON.stringify(res.data));
        })
        .catch(() => {});
    }
  }, []);

  const getRoleBadgeColor = (role?: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'COMPLIANCE_MANAGER': return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30';
      case 'AUDITOR': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      default: return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    }
  };

  return (
    <header className="h-16 bg-[#0B0F19]/90 backdrop-blur border-b border-slate-800/80 px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Search / Org info */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2 bg-slate-900/80 border border-slate-800 px-3 py-1.5 rounded-lg">
          <Shield className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-slate-200">Enterprise Global Corp</span>
          <span className="text-[10px] text-slate-500">|</span>
          <span className="text-[11px] text-emerald-400 font-mono font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            CONTINUOUS MONITORED
          </span>
        </div>
      </div>

      {/* Actions & User Badge */}
      <div className="flex items-center space-x-4">
        <Link
          href="/documents"
          className="flex items-center space-x-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium transition-colors shadow-sm shadow-indigo-600/30"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Policy PDF</span>
        </Link>

        <div className="h-4 w-px bg-slate-800"></div>

        {/* User Info */}
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-indigo-400">
            {user?.full_name ? user.full_name.charAt(0) : 'U'}
          </div>
          <div className="text-left hidden md:block">
            <p className="text-xs font-medium text-slate-200">{user?.full_name || 'Sarah Connor'}</p>
            <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono border ${getRoleBadgeColor(user?.role)}`}>
              {user?.role || 'ADMIN'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
