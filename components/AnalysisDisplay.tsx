
import React from 'react';
import { AIAnalysis } from '../types';

interface AnalysisDisplayProps {
  analysis: AIAnalysis;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis }) => {
  const getRatingColor = (rating: number) => {
    if (rating >= 8) return 'text-green-400';
    if (rating >= 5) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-4 p-4 glass rounded-xl">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-blue-400">AI Carrier Analysis</h3>
        <span className={`font-mono font-bold text-xl ${getRatingColor(analysis.securityRating)}`}>
          {analysis.securityRating}/10
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-3 bg-slate-800/50 rounded-lg">
          <p className="text-xs text-slate-500 uppercase font-bold mb-1">Estimated Capacity</p>
          <p className="text-sm text-slate-200">{analysis.capacity}</p>
        </div>
        <div className="p-3 bg-slate-800/50 rounded-lg">
          <p className="text-xs text-slate-500 uppercase font-bold mb-1">Security Score</p>
          <p className="text-sm text-slate-200">{analysis.securityRating > 7 ? 'High Stealth' : 'Visible Risk'}</p>
        </div>
      </div>

      <div>
        <p className="text-xs text-slate-500 uppercase font-bold mb-2">Vulnerabilities</p>
        <div className="flex flex-wrap gap-2">
          {analysis.vulnerabilities.map((v, i) => (
            <span key={i} className="px-2 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded text-xs">
              {v}
            </span>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs text-slate-500 uppercase font-bold mb-1">AI Recommendation</p>
        <p className="text-xs text-slate-400 italic">
          "{analysis.recommendations}"
        </p>
      </div>
    </div>
  );
};

export default AnalysisDisplay;
