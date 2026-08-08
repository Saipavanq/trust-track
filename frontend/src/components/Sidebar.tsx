'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  FileText, 
  ListTodo, 
  AlertTriangle, 
  Sliders, 
  FolderLock, 
  Wrench, 
  Layers, 
  FileSearch, 
  History, 
  Settings,
  LogOut
} from 'lucide-react';

const navigationItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Documents', href: '/documents', icon: FileText },
  { name: 'Requirements', href: '/requirements', icon: ListTodo },
  { name: 'Risk Management', href: '/risks', icon: AlertTriangle },
  { name: 'Controls & Testing', href: '/controls', icon: Sliders },
  { name: 'Evidence Repository', href: '/evidence', icon: FolderLock },
  { name: 'Remediation Tasks', href: '/remediation', icon: Wrench },
  { name: 'Framework Mapping', href: '/frameworks', icon: Layers },
  { name: 'Audit Reports', href: '/reports', icon: FileSearch },
  { name: 'Audit Trail', href: '/audit-log', icon: History },
  { name: 'Settings & Integrations', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  const handleLogout = () => {
    localStorage.removeItem('trustguard_token');
    localStorage.removeItem('trustguard_user');
    window.location.href = '/login';
  };

  return (
    <aside className="w-64 bg-[#0F172A] border-r border-slate-800/80 flex flex-col justify-between h-screen sticky top-0 z-40">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800/80 flex items-center space-x-3">
          <div className="p-2.5 bg-indigo-600/20 border border-indigo-500/40 rounded-xl shadow-lg shadow-indigo-500/10">
            <ShieldCheck className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-white tracking-tight flex items-center gap-1.5">
              TrustGuard <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300">GRC</span>
            </h1>
            <p className="text-[10px] text-slate-400 tracking-wide uppercase font-medium">Continuous Trust Engine</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-180px)]">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer / User Profile & Logout */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-900/40">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/20"
        >
          <span className="flex items-center space-x-2">
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </span>
          <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">v1.0</span>
        </button>
      </div>
    </aside>
  );
}
