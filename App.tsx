import React, { useState } from 'react';
import { UploadedFile } from './types';
import { analyzeDocument } from './services/geminiService';
import FileUpload from './components/FileUpload';
import ForensicReport from './components/ForensicReport';
import DocumentViewer from './components/DocumentViewer';
import { 
    Loader2, 
    AlertCircle, 
    CheckCircle2,
    ShieldAlert,
    FileText,
    Download,
    Trash2
} from 'lucide-react';

const StatCard: React.FC<{ label: string; value: number | string; subtext: string; icon?: React.ReactNode; isRed?: boolean; isGreen?: boolean }> = ({ label, value, subtext, icon, isRed, isGreen }) => (
    <div className={`p-6 rounded-2xl border flex justify-between items-start shadow-sm bg-white transition-shadow hover:shadow-md ${
        isRed ? 'border-red-100' : 
        isGreen ? 'border-emerald-100' : 
        'border-gray-100'
    }`}>
        <div>
            <h4 className={`text-xs font-bold uppercase tracking-wider mb-2 ${
                isRed ? 'text-red-500' : isGreen ? 'text-emerald-500' : 'gradient-text'
            }`}>{label}</h4>
            <div className="text-5xl font-semibold text-[#2f2f2f] font-[DM Sans]">{value}</div>
            <p className="text-sm text-[#494949] mt-2 font-medium opacity-80">{subtext}</p>
        </div>
        <div className="opacity-80">
            {icon}
        </div>
    </div>
);

const App: React.FC = () => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [expandedFileId, setExpandedFileId] = useState<string | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    const newFiles: UploadedFile[] = files.map((file) => ({
      id: Math.random().toString(36).substring(7),
      file,
      previewUrl: URL.createObjectURL(file),
      status: 'pending',
    }));

    setUploadedFiles((prev) => [...prev, ...newFiles]);

    // Process queue
    for (const fileObj of newFiles) {
      await processFile(fileObj);
    }
  };

  const processFile = async (fileObj: UploadedFile) => {
    updateFileStatus(fileObj.id, 'analyzing');
    try {
      const result = await analyzeDocument(fileObj.file);
      setUploadedFiles((prev) =>
        prev.map((f) =>
          f.id === fileObj.id
            ? { ...f, status: 'complete', result }
            : f
        )
      );
    } catch (error) {
      console.error(error);
      setUploadedFiles((prev) =>
        prev.map((f) =>
          f.id === fileObj.id
            ? { ...f, status: 'error', error: "Failed to analyze document." }
            : f
        )
      );
    }
  };

  const updateFileStatus = (id: string, status: UploadedFile['status']) => {
    setUploadedFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status } : f))
    );
  };

  const toggleExpand = (id: string) => {
      if (expandedFileId === id) {
          setExpandedFileId(null);
      } else {
          setExpandedFileId(id);
      }
  }

  const handleExportCSV = () => {
    const completedFiles = uploadedFiles.filter(f => f.status === 'complete' && f.result);
    
    if (completedFiles.length === 0) {
        alert("No analyzed data available to export.");
        return;
    }

    const headers = [
        "File Name", 
        "Document Type", 
        "Risk Level", 
        "Composite Score", 
        "Confidence",
        "Primary Reason",
        "Image Quality Score",
        "Handwriting Score",
        "Ink/Print Score",
        "Pixel/AI Score",
        "AI Probability",
        "Content Score"
    ];

    const rows = completedFiles.map(f => {
        const r = f.result!;
        const clean = (text: string) => `"${(text || "").replace(/"/g, '""')}"`;
        
        return [
            clean(f.file.name),
            clean(r.document_type_detected),
            clean(r.risk_level),
            r.composite_score,
            r.confidence,
            clean(r.primaryReason),
            r.modules.image_quality.score,
            r.modules.handwriting_forensics.score,
            r.modules.ink_print_analysis.score,
            r.modules.pixel_forensics.score,
            r.modules.pixel_forensics.ai_probability,
            r.modules.content_validation.score
        ].join(",");
    });

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `irame_audit_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Stats Logic
  const totalUploads = uploadedFiles.length;
  const auditedCount = uploadedFiles.filter(f => f.status === 'complete').length;
  // Red flags are High Risk or Forged
  const redFlagsCount = uploadedFiles.filter(f => f.result && (f.result.risk_level === 'FORGED' || f.result.risk_level === 'HIGH_RISK')).length;
  // Green is Genuine or Low Risk
  const verifiedGreenCount = uploadedFiles.filter(f => f.result && (f.result.risk_level === 'GENUINE' || f.result.risk_level === 'LOW_RISK')).length;
  const successRate = totalUploads > 0 ? Math.round((auditedCount / totalUploads) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#494949] font-sans pb-20">
      
      {/* Navbar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center text-white shadow-lg shadow-purple-900/10">
                <ShieldAlert size={24} />
             </div>
             <div>
                <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#2f2f2f] font-[DM Sans]">Image Forensics</h1>
                <p className="text-sm gradient-text font-bold uppercase tracking-widest mt-1">Irame Intelligent Auditor</p>
             </div>
          </div>

          <div className="flex items-center gap-6">
             <div className="hidden md:flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-full px-4 py-1.5 shadow-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-sm font-medium text-[#494949]">Agent Active</span>
             </div>
             
             {/* IRAME Logo */}
             <div className="relative ml-5">
                <div className="font-[DM Sans] font-bold text-2xl tracking-[0.15em] text-[#2f2f2f] px-1 relative z-10">
                    IRAME
                </div>
                {/* Top Right Bracket */}
                <div className="absolute -top-2 -right-2 w-5 h-5 border-t-[3px] border-r-[3px] border-[#2f2f2f]"></div>
                {/* Bottom Left Bracket */}
                <div className="absolute -bottom-2 -left-2 w-5 h-5 border-b-[3px] border-l-[3px] border-[#2f2f2f]"></div>
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
                label="TOTAL UPLOADS" 
                value={totalUploads} 
                subtext="In queue & processed" 
                icon={<div className="h-12 w-12 bg-gray-100 rounded-lg" />}
            />
            <StatCard 
                label="AUDITED" 
                value={auditedCount} 
                subtext={`${successRate}% success rate`}
                icon={<CheckCircle2 className="h-10 w-10 text-emerald-600" />} 
            />
            <StatCard 
                label="HIGH RISK" 
                value={redFlagsCount} 
                subtext="Forged / High Risk"
                isRed
                icon={<AlertCircle className="h-10 w-10 text-red-500" />}
            />
             <StatCard 
                label="VERIFIED" 
                value={verifiedGreenCount} 
                subtext="Genuine / Low Risk"
                isGreen
                icon={<ShieldAlert className="h-10 w-10 text-emerald-500" />}
            />
        </div>

        {/* Workstation Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-200 pb-6">
            <div>
                <h2 className="text-4xl font-semibold text-[#2f2f2f] font-[DM Sans]">Forensic Audit Workstation</h2>
                <div className="flex items-center gap-2 mt-2">
                  <p className="text-[#494949] text-lg font-medium">5-Module Analysis Pipeline</p>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#A05CFF]/10 text-[#A05CFF] border border-[#A05CFF]/20">
                    Irame Agent v1.0
                  </span>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <button 
                    onClick={handleExportCSV}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-[#494949] hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm"
                >
                    <Download size={18} /> Export CSV
                </button>
                <button 
                    onClick={() => setUploadedFiles([])}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-[#494949] hover:text-red-600 hover:border-red-200 transition-colors shadow-sm"
                >
                    <Trash2 size={18} /> Clear Queue
                </button>
            </div>
        </div>

        {/* Upload Area */}
        <div className="border border-dashed border-gray-300 rounded-2xl p-2 bg-white shadow-sm">
            <FileUpload onFilesSelected={handleFilesSelected} />
        </div>

        {/* Results Table */}
        {uploadedFiles.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-lg">
                {/* Table Header */}
                <div className="grid grid-cols-12 gap-4 px-8 py-5 border-b border-gray-100 bg-gray-50 text-xs font-bold text-[#2f2f2f] uppercase tracking-wider">
                    <div className="col-span-3">Document</div>
                    <div className="col-span-2">Status</div>
                    <div className="col-span-1">Risk Level</div>
                    <div className="col-span-1">Score</div>
                    <div className="col-span-4">Primary Conclusion</div>
                    <div className="col-span-1 text-right">Actions</div>
                </div>

                {/* Table Body */}
                <div className="divide-y divide-gray-100">
                    {uploadedFiles.map((file) => (
                        <div key={file.id} className="group">
                            <div className="grid grid-cols-12 gap-4 px-8 py-6 items-center hover:bg-purple-50/30 transition-colors">
                                {/* Document */}
                                <div className="col-span-3 flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0 border border-gray-200 shadow-sm flex items-center justify-center">
                                        {file.file.type.includes('image') ? (
                                            <img src={file.previewUrl} alt="thumb" className="w-full h-full object-cover" />
                                        ) : (
                                            <FileText size={24} className="text-gray-400" />
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-base font-semibold text-[#2f2f2f] truncate">{file.file.name}</p>
                                        <p className="text-sm text-[#494949] opacity-70">{(file.file.size / 1024).toFixed(1)} KB</p>
                                    </div>
                                </div>

                                {/* Status */}
                                <div className="col-span-2">
                                    {file.status === 'analyzing' && (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                                            <Loader2 size={12} className="animate-spin" /> Analyzing
                                        </span>
                                    )}
                                    {file.status === 'pending' && (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 border border-gray-200">
                                            Queued
                                        </span>
                                    )}
                                    {file.status === 'error' && (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-100">
                                            Error
                                        </span>
                                    )}
                                    {file.status === 'complete' && (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Audited
                                        </span>
                                    )}
                                </div>

                                {/* Risk Level */}
                                <div className="col-span-1">
                                    {file.result && (
                                        <span className={`text-[10px] font-bold px-2 py-1 rounded border ${
                                            file.result.risk_level === 'GENUINE' ? 'text-emerald-700 bg-emerald-50 border-emerald-200' :
                                            file.result.risk_level === 'LOW_RISK' ? 'text-blue-700 bg-blue-50 border-blue-200' :
                                            file.result.risk_level === 'MEDIUM_RISK' ? 'text-amber-700 bg-amber-50 border-amber-200' :
                                            'text-red-700 bg-red-50 border-red-200'
                                        }`}>
                                            {file.result.risk_level.replace('_', ' ')}
                                        </span>
                                    )}
                                </div>

                                {/* Score */}
                                <div className="col-span-1">
                                    {file.result && (
                                        <div className="flex items-baseline gap-1">
                                            <span className={`text-xl font-bold ${
                                                file.result.composite_score > 80 ? 'text-emerald-600' : 
                                                file.result.composite_score > 50 ? 'text-amber-600' : 'text-red-600'
                                            }`}>
                                                {file.result.composite_score}
                                            </span>
                                            <span className="text-sm text-[#494949] opacity-60">/100</span>
                                        </div>
                                    )}
                                </div>

                                {/* Summary */}
                                <div className="col-span-4 pr-4">
                                    {file.result ? (
                                        <p className="text-sm text-[#494949] line-clamp-2 leading-relaxed font-medium">
                                            {file.result.primaryReason}
                                        </p>
                                    ) : (
                                        <div className="h-2 w-32 bg-gray-200 rounded animate-pulse"></div>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="col-span-1 text-right">
                                    {file.status === 'complete' && (
                                        <button 
                                            onClick={() => toggleExpand(file.id)}
                                            className="text-xs font-bold gradient-text hover:opacity-80 uppercase tracking-wide transition-all border-b-2 border-transparent hover:border-purple-500"
                                        >
                                            {expandedFileId === file.id ? 'Close' : 'View Report'}
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Expanded Details */}
                            {expandedFileId === file.id && file.result && (
                                <div className="bg-gray-50 border-t border-b border-gray-200 p-8 animate-in slide-in-from-top-2 duration-300">
                                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                                        <DocumentViewer 
                                            imageUrl={file.previewUrl} 
                                            regions={file.result.suspiciousRegions || []} 
                                            fileType={file.file.type}
                                        />
                                        <ForensicReport result={file.result} />
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        )}
      </main>
    </div>
  );
};

export default App;