'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import { 
  FileText, 
  Upload, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Trash2, 
  ArrowRight,
  Clock
} from 'lucide-react';
import { apiClient } from '@/lib/api';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const fetchDocuments = async () => {
    try {
      const res = await apiClient.get('/documents');
      setDocuments(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      await apiClient.post('/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSelectedFile(null);
      await fetchDocuments();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to upload document.');
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async (docId: string) => {
    setAnalyzingId(docId);
    try {
      await apiClient.post(`/documents/${docId}/analyze`);
      await fetchDocuments();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Document AI analysis failed.');
    } finally {
      setAnalyzingId(null);
    }
  };

  const handleDelete = async (docId: string) => {
    if (!confirm('Are you sure you want to delete this policy document?')) return;
    try {
      await apiClient.delete(`/documents/${docId}`);
      await fetchDocuments();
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
                <FileText className="w-6 h-6 text-indigo-400" />
                Compliance Policy Documents
              </h1>
              <p className="text-xs text-slate-400">
                Upload governance policies (PDF). Gemini AI extracts explicit requirements, potential risks, and recommended controls.
              </p>
            </div>

            {/* Upload Box */}
            <form onSubmit={handleUpload} className="flex items-center space-x-3 bg-slate-900/80 p-2 border border-slate-800 rounded-2xl glass-panel">
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="text-xs text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700 cursor-pointer"
              />
              <button
                type="submit"
                disabled={!selectedFile || uploading}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-md shadow-indigo-600/30 disabled:opacity-40 cursor-pointer"
              >
                {uploading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload PDF</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Document Inventory Table */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl glass-panel overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-200">Uploaded Compliance Documents ({documents.length})</h3>
              <span className="text-xs text-slate-500">PyMuPDF Text Engine + Gemini AI Requirements Service</span>
            </div>

            {loading ? (
              <div className="p-12 text-center text-slate-400 text-xs">Loading documents...</div>
            ) : documents.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <FileText className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">No compliance documents uploaded yet.</p>
                <p className="text-xs text-slate-500">Upload your security policies or ISO 27001 / SOC 2 PDF documents to get started.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-800/80">
                {documents.map((doc) => (
                  <div key={doc.id} className="p-5 hover:bg-slate-800/30 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 max-w-xl">
                      <div className="flex items-center space-x-3">
                        <span className="font-bold text-sm text-slate-100">{doc.filename}</span>
                        <span className="text-[10px] font-mono text-slate-500">({(doc.file_size / 1024).toFixed(1)} KB)</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-semibold ${
                          doc.status === 'ANALYZED' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          doc.status === 'PROCESSING' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 animate-pulse' :
                          doc.status === 'FAILED' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                          'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                          {doc.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-2">
                        {doc.summary || 'Document uploaded. Click "Analyze with AI" to extract requirements.'}
                      </p>
                    </div>

                    <div className="flex items-center space-x-3">
                      {doc.status !== 'ANALYZED' ? (
                        <button
                          onClick={() => handleAnalyze(doc.id)}
                          disabled={analyzingId === doc.id}
                          className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all shadow-md shadow-indigo-600/30 cursor-pointer disabled:opacity-50"
                        >
                          {analyzingId === doc.id ? (
                            <>
                              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              <span>Extracting AI Requirements...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Analyze with AI</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <Link
                          href={`/documents/${doc.id}`}
                          className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                        >
                          <span>View Extracted Requirements</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}

                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                        title="Delete document"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
