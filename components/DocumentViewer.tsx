import React, { useState } from 'react';
import { SuspiciousRegion } from '../types';
import { Eye, EyeOff, Scan, Target, MousePointer2, FileText } from 'lucide-react';

interface DocumentViewerProps {
  imageUrl: string;
  regions: SuspiciousRegion[];
  fileType?: string;
}

const DocumentViewer: React.FC<DocumentViewerProps> = ({ imageUrl, regions, fileType = 'image/jpeg' }) => {
  const isPdf = fileType === 'application/pdf';
  const [showOverlays, setShowOverlays] = useState(!isPdf);
  const [activeRegionIndex, setActiveRegionIndex] = useState<number | null>(null);

  return (
    <div className="flex flex-col h-[600px] bg-gray-950 rounded-2xl overflow-hidden border border-gray-800 shadow-2xl ring-1 ring-gray-800">
      {/* Header / Toolbar */}
      <div className="bg-gray-900 border-b border-gray-800 p-4 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2.5">
           <div className="p-1.5 bg-[#A05CFF]/10 rounded-md">
             <Scan className="text-[#A05CFF]" size={18} />
           </div>
           <div>
             <span className="font-[DM Sans] font-bold text-gray-200 text-sm tracking-wide block">FORENSIC SCANNER</span>
             <span className="text-[10px] text-gray-500 font-mono uppercase">Irame Vision Engine v2.0</span>
           </div>
        </div>
        {!isPdf ? (
            <button
            onClick={() => setShowOverlays(!showOverlays)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all border ${
                showOverlays 
                ? 'bg-[#A05CFF]/10 text-[#A05CFF] border-[#A05CFF]/30 hover:bg-[#A05CFF]/20' 
                : 'bg-gray-800 text-gray-400 border-gray-700 hover:bg-gray-700'
            }`}
            >
            {showOverlays ? <Eye size={14} /> : <EyeOff size={14} />}
            {showOverlays ? 'Heatmap Active' : 'Heatmap Hidden'}
            </button>
        ) : (
             <div className="px-3 py-1.5 rounded-lg text-xs font-bold text-gray-500 border border-gray-800 bg-gray-900 flex items-center gap-2">
                 <FileText size={14} /> PDF View Mode
             </div>
        )}
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Document Area */}
        <div className="flex-1 relative bg-black/50 overflow-auto flex items-center justify-center p-8">
            {isPdf ? (
                 <iframe 
                    src={imageUrl} 
                    className="w-full h-full rounded-md border border-white/5 bg-white" 
                    title="PDF Document Viewer"
                 />
            ) : (
                <div className="relative inline-block shadow-2xl">
                    <img
                        src={imageUrl}
                        alt="Analyzed Document"
                        className="max-w-full max-h-[500px] object-contain rounded-md border border-white/5 opacity-90"
                    />
                    
                    {/* Overlays */}
                    {showOverlays && regions.map((region, idx) => (
                        <div
                            key={idx}
                            className={`absolute transition-all duration-300 rounded-sm ${
                                activeRegionIndex === idx 
                                ? 'z-30 bg-red-500/30 shadow-[0_0_40px_rgba(239,68,68,0.9)] border-2 border-red-400 scale-[1.02]' 
                                : 'z-20 bg-red-500/15 shadow-[0_0_20px_rgba(239,68,68,0.4)] border border-red-500/40 hover:bg-red-500/25'
                            }`}
                            style={{
                                top: `${region.y}%`,
                                left: `${region.x}%`,
                                width: `${region.width}%`,
                                height: `${region.height}%`,
                            }}
                            onMouseEnter={() => setActiveRegionIndex(idx)}
                            onMouseLeave={() => setActiveRegionIndex(null)}
                        >
                            {/* Corner Markers for "Tech" feel */}
                            <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t border-l border-white/80"></div>
                            <div className="absolute top-0 right-0 w-1.5 h-1.5 border-t border-r border-white/80"></div>
                            <div className="absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l border-white/80"></div>
                            <div className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r border-white/80"></div>
                            
                            {/* Label on Hover */}
                            <div className={`absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900/90 text-white text-[10px] px-2 py-1 rounded border border-white/10 whitespace-nowrap transition-opacity pointer-events-none ${activeRegionIndex === idx ? 'opacity-100' : 'opacity-0'}`}>
                            {region.label}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>

        {/* Sidebar Findings List (Only if regions exist) */}
        {regions.length > 0 ? (
            <div className="w-72 bg-gray-900 border-l border-gray-800 flex flex-col">
                <div className="p-4 border-b border-gray-800 bg-gray-900/50">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                      <Target size={14} />
                      Detected Anomalies ({regions.length})
                    </h4>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
                    {regions.map((region, idx) => (
                        <div 
                            key={idx}
                            className={`p-3 rounded-lg border cursor-pointer transition-all relative overflow-hidden group ${
                                activeRegionIndex === idx 
                                ? 'bg-red-500/10 border-red-500/50 shadow-md' 
                                : 'bg-gray-800/40 border-gray-700/50 hover:bg-gray-800 hover:border-gray-600'
                            }`}
                            onMouseEnter={() => !isPdf && setActiveRegionIndex(idx)}
                            onMouseLeave={() => !isPdf && setActiveRegionIndex(null)}
                        >
                            {activeRegionIndex === idx && !isPdf && (
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div>
                            )}
                            <div className="flex items-start gap-3 pl-2">
                                <div className={`mt-0.5 p-1 rounded ${activeRegionIndex === idx ? 'bg-red-500/20 text-red-400' : 'bg-gray-700 text-gray-500'}`}>
                                    <Target size={12} />
                                </div>
                                <div>
                                    <p className={`text-xs font-bold leading-tight ${activeRegionIndex === idx ? 'text-red-300' : 'text-gray-300'}`}>
                                        Anomaly #{idx + 1}
                                    </p>
                                    <p className="text-[11px] text-gray-400 mt-1 leading-snug group-hover:text-gray-300">
                                        {region.label}
                                    </p>
                                    {region.page && region.page > 1 && (
                                        <span className="inline-block mt-1 text-[9px] bg-gray-700 text-gray-300 px-1.5 rounded">
                                            Page {region.page}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                {isPdf ? (
                    <div className="p-3 bg-gray-800/50 border-t border-gray-800 text-[10px] text-gray-500 text-center">
                        Visual overlay not supported for PDF. <br/> Refer to anomaly list.
                    </div>
                ) : (
                    <div className="p-3 bg-gray-800/50 border-t border-gray-800 text-[10px] text-gray-500 text-center flex items-center justify-center gap-1">
                        <MousePointer2 size={10} /> Hover over list to locate on image
                    </div>
                )}
            </div>
        ) : (
             <div className="w-64 bg-gray-900 border-l border-gray-800 flex flex-col items-center justify-center text-center p-6">
                <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center mb-3">
                    <Scan size={20} className="text-gray-600" />
                </div>
                <p className="text-xs text-gray-400 font-medium">No distinct visual anomalies identified.</p>
                <p className="text-[10px] text-gray-600 mt-2">The document may still have logical errors listed in the report.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default DocumentViewer;