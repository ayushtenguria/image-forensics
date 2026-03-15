import React from 'react';
import { AnalysisResult, ModuleData } from '../types';
import { 
  FileSearch, 
  Bot, 
  Scan, 
  PenTool, 
  FileText,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip } from 'recharts';

interface ForensicReportProps {
  result: AnalysisResult;
}

const ForensicReport: React.FC<ForensicReportProps> = ({ result }) => {
  
  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'GENUINE': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'LOW_RISK': return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'MEDIUM_RISK': return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'HIGH_RISK': return 'text-orange-700 bg-orange-50 border-orange-200';
      case 'FORGED': return 'text-red-700 bg-red-50 border-red-200';
      default: return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  const scoreData = [
    { name: 'Trust', value: result.composite_score },
    { name: 'Risk', value: 100 - result.composite_score },
  ];
  
  const scoreColor = result.composite_score >= 85 ? '#10b981' : result.composite_score >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div className="space-y-8">
      {/* Executive Summary */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8">
        <div className="flex flex-col md:flex-row gap-8 items-start">
            
          {/* Score Chart */}
          <div className="w-full md:w-auto flex flex-col items-center justify-center">
             <div className="w-40 h-40 relative">
                <PieChart width={160} height={160}>
                    <Pie
                    data={scoreData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                    stroke="none"
                    >
                    <Cell fill={scoreColor} />
                    <Cell fill="#f1f5f9" />
                    </Pie>
                    <Tooltip />
                </PieChart>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-4xl font-bold text-[#2f2f2f]">{result.composite_score}</span>
                    <span className="text-[10px] text-[#494949] uppercase font-bold tracking-wider opacity-60">Composite</span>
                </div>
             </div>
             <div className={`mt-4 px-4 py-1.5 rounded-full text-xs font-bold border uppercase tracking-wider ${getRiskColor(result.risk_level)}`}>
                {result.risk_level.replace('_', ' ')}
             </div>
          </div>

          <div className="flex-1 w-full space-y-5">
             <div>
                <h2 className="text-2xl font-bold text-[#2f2f2f] font-[DM Sans]">{result.document_type_detected}</h2>
                <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-gray-500 font-medium">Confidence: {result.confidence}%</span>
                    <span className="text-gray-300">|</span>
                    <span className="text-sm text-gray-500 font-medium">Action: <span className="text-[#2f2f2f] font-bold">{result.recommended_action}</span></span>
                </div>
             </div>
             
             <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#A05CFF]"></div>
                <h4 className="text-xs font-bold text-[#A05CFF] uppercase tracking-wide mb-2">Primary Forensic Conclusion</h4>
                <p className="text-[#2f2f2f] text-base font-medium leading-relaxed">
                    {result.primaryReason}
                </p>
             </div>
          </div>
        </div>
      </div>

      {/* Module Grid */}
      <div>
        <h3 className="text-lg font-bold text-[#2f2f2f] mb-4 font-[DM Sans]">Detailed Module Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            <ModuleCard 
                title="Image Quality & Capture" 
                icon={<FileSearch className="w-5 h-5" />} 
                data={result.modules.image_quality}
                colorClass="blue"
            />
            <ModuleCard 
                title="Handwriting Forensics" 
                icon={<PenTool className="w-5 h-5" />} 
                data={result.modules.handwriting_forensics}
                colorClass="purple"
            />
            <ModuleCard 
                title="Ink & Print Analysis" 
                icon={<Scan className="w-5 h-5" />} 
                data={result.modules.ink_print_analysis}
                colorClass="indigo"
            />
            <ModuleCard 
                title="Pixel & AI Forensics" 
                icon={<Bot className="w-5 h-5" />} 
                data={result.modules.pixel_forensics}
                extraInfo={result.modules.pixel_forensics.ai_probability > 0 ? `AI Prob: ${result.modules.pixel_forensics.ai_probability}%` : undefined}
                colorClass="rose"
            />
            <ModuleCard 
                title="Content Validation" 
                icon={<FileText className="w-5 h-5" />} 
                data={result.modules.content_validation}
                colorClass="emerald"
            />
        </div>
      </div>

      {/* Evidence Chain */}
      <div>
          <h3 className="text-lg font-bold text-[#2f2f2f] mb-4 font-[DM Sans]">Evidence Chain & Audit Trail</h3>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-xs uppercase font-bold text-gray-500 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-3">Module</th>
                            <th className="px-6 py-3">Severity</th>
                            <th className="px-6 py-3">Finding</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {result.evidence_chain.map((item, idx) => (
                            <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 font-medium text-[#2f2f2f]">{item.module}</td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                        item.severity === 'CRITICAL' || item.severity === 'HIGH' ? 'bg-red-100 text-red-700' :
                                        item.severity === 'MEDIUM' ? 'bg-amber-100 text-amber-700' :
                                        'bg-blue-100 text-blue-700'
                                    }`}>
                                        {item.severity}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-gray-600">{item.finding}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {result.evidence_chain.length === 0 && (
                <div className="p-8 text-center text-gray-400 italic">No critical evidence flags raised.</div>
            )}
          </div>
      </div>
    </div>
  );
};

const ModuleCard: React.FC<{ 
    title: string; 
    icon: React.ReactNode; 
    data: ModuleData; 
    extraInfo?: string;
    colorClass: 'blue' | 'purple' | 'indigo' | 'rose' | 'emerald';
}> = ({ title, icon, data, extraInfo, colorClass }) => {
    
    const colors = {
        blue: 'text-blue-600 bg-blue-50 border-blue-100',
        purple: 'text-purple-600 bg-purple-50 border-purple-100',
        indigo: 'text-indigo-600 bg-indigo-50 border-indigo-100',
        rose: 'text-rose-600 bg-rose-50 border-rose-100',
        emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    };

    const headerColors = {
        blue: 'text-blue-900',
        purple: 'text-purple-900',
        indigo: 'text-indigo-900',
        rose: 'text-rose-900',
        emerald: 'text-emerald-900',
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow">
            <div className={`px-5 py-4 border-b flex items-center justify-between ${colors[colorClass]} border-opacity-50`}>
                <div className="flex items-center gap-2">
                    {icon}
                    <h3 className={`font-bold text-sm uppercase tracking-wider ${headerColors[colorClass]}`}>{title}</h3>
                </div>
                <div className="flex items-center gap-2">
                    {extraInfo && <span className="text-[10px] font-bold bg-white/50 px-2 py-0.5 rounded text-gray-800">{extraInfo}</span>}
                    <span className={`text-sm font-bold ${data.score < 50 ? 'text-red-600' : 'text-gray-800'}`}>{data.score}/100</span>
                </div>
            </div>
            <div className="p-5 flex-1 flex flex-col gap-3">
                {data.details && (
                    <p className="text-xs text-gray-500 italic mb-2 border-l-2 border-gray-200 pl-2">
                        {data.details}
                    </p>
                )}
                {data.flags.length > 0 ? (
                    <ul className="space-y-2">
                        {data.flags.map((flag, i) => (
                            <li key={i} className="text-sm text-[#494949] flex items-start gap-2">
                                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                <span className="leading-snug">{flag}</span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="flex items-center gap-2 text-sm text-emerald-600 mt-auto opacity-80">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>No anomalies detected</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ForensicReport;