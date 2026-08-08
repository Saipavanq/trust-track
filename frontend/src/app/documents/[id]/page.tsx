'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { 
  FileText, 
  ArrowLeft, 
  Sparkles, 
  Quote, 
  ShieldAlert, 
  Sliders, 
  CheckCircle2
} from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function DocumentDetailPage() {
  const params = useParams();
  const documentId = params?.id as string;

  const [document, setDocument] = useState<any>(null);
  const [requirements, setRequirements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!documentId) return;

    const fetchData = async () => {
      try {
        const [docRes, reqRes] = await Promise.all([
          apiClient.get(`/documents/${documentId}`),
          apiClient.get(`/requirements?document_id=${documentId}`)
        ]);
        setDocument(docRes.data);
        setRequirements(reqRes.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [documentId]);

  if (loading) {
    return (
      <div className="flex h-screen bg-[#0B0F19]">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <div className="flex-1 flex items-center justify-center">
            <div className="flex items-center space-x-3 text-indigo-400">
              <div className="w-6 h-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm font-medium">Loading document analysis...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0B0F19] overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header />

        <main className="p-8 space-y-8">
          {/* Back button & Document Header */}
          <div className="space-y-4">
            <Link href="/documents" className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-slate-200">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Documents</span>
            </Link>

            <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-3xl glass-panel flex flex-col md:flex-row justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-3">
                  <FileText className="w-6 h-6 text-indigo-400" />
                  <h1 className="text-xl font-bold text-white tracking-tight">{document?.filename}</h1>
                  <span className="text-xs px-2.5 py-0.5 rounded font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    AI ANALYZED
                  </span>
                </div>
                <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                  {document?.summary}
                </p>
              </div>

              <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 text-center shrink-0">
                <p className="text-[10px] text-slate-500 uppercase font-medium">Extracted Requirements</p>
                <p className="text-3xl font-extrabold text-indigo-400 font-mono">{requirements.length}</p>
              </div>
            </div>
          </div>

          {/* Requirements List */}
          <div className="space-y-6">
            <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              Extracted Compliance Requirements & Recommended Mapping
            </h2>

            {requirements.map((req) => (
              <div key={req.id} className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl glass-panel space-y-4">
                {/* Header info */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {req.code || 'REQ-001'}
                    </span>
                    <h3 className="text-sm font-bold text-slate-100">{req.title}</h3>
                  </div>
                  <div className="flex items-center space-x-3 text-xs">
                    <span className="text-slate-400">Category: <strong className="text-slate-200">{req.category}</strong></span>
                    <span className="text-slate-500">|</span>
                    <span className="text-emerald-400 font-mono font-semibold">AI Confidence: {(req.confidence * 100).toFixed(0)}%</span>
                  </div>
                </div>

                {/* Source text quote (Section 9 & 26 mandate) */}
                <div className="p-4 bg-slate-950/70 border border-slate-800/80 rounded-xl space-y-1.5">
                  <div className="flex items-center space-x-2 text-[10px] uppercase font-bold tracking-wider text-indigo-400">
                    <Quote className="w-3.5 h-3.5" />
                    <span>Exact Source Policy Text (Document Preserved Quote)</span>
                  </div>
                  <p className="text-xs font-mono text-slate-300 italic pl-2 border-l-2 border-indigo-500/60">
                    "{req.source_text}"
                  </p>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-400">{req.description}</p>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
