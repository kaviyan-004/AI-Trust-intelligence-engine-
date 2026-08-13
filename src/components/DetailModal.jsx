import React from 'react';
import { X, Info, ArrowUpRight, CheckCircle2, AlertOctagon, AlertTriangle } from 'lucide-react';
import { evaluateTrustScore, buildExplainabilityLayer } from '../services/trustEngine';

export default function DetailModal({ item, onClose, onReanalyze }) {
  if (!item) return null;

  const scoreEval = evaluateTrustScore(item.score);
  
  // Reconstruct explainability
  let explainability;
  if (item.fullData) {
    explainability = buildExplainabilityLayer(item.fullData);
  } else {
    explainability = {
      score: item.score,
      level: item.level,
      featureContributions: [
        { name: 'Primary Feature Analysis', impact: item.score >= 70 ? 25 : -35, type: item.score >= 70 ? 'GREEN' : 'RED', description: item.summary }
      ],
      positiveFactors: item.score >= 70 ? ['Legitimate domain structure', 'No malicious flags'] : [],
      riskFactors: item.score < 70 ? [item.summary] : [],
      disclaimer: 'Prototype Explainability Layer'
    };
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl overflow-hidden shadow-xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm border shadow-2xs"
              style={{ backgroundColor: `${scoreEval.hexColor}15`, color: scoreEval.hexColor, borderColor: `${scoreEval.hexColor}30` }}
            >
              {item.score}
            </div>
            <div>
              <span className="text-xs font-mono font-semibold text-blue-600 uppercase tracking-wider">
                Analysis Report #{item.id}
              </span>
              <h3 className="text-base font-bold text-slate-900 truncate max-w-md">
                {item.input}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Trust Level Banner */}
          <div
            className="p-4 rounded-xl border flex items-center justify-between"
            style={{
              backgroundColor: `${scoreEval.hexColor}08`,
              borderColor: `${scoreEval.hexColor}30`
            }}
          >
            <div>
              <div className="text-xs uppercase font-bold text-slate-500 tracking-wider">
                Assessed Trust Category
              </div>
              <div className="text-xl font-black tracking-wide" style={{ color: scoreEval.hexColor }}>
                {scoreEval.level}
              </div>
              <p className="text-xs text-slate-600 mt-1">
                {scoreEval.summaryText}
              </p>
            </div>

            <div className="text-right">
              <div className="text-2xl font-black text-slate-900 font-mono">
                {item.score} <span className="text-xs text-slate-400 font-sans">/ 100</span>
              </div>
              <div className="text-xs text-slate-500 font-medium">
                {scoreEval.riskCategory}
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-xs text-slate-500 font-medium">Content Type</div>
              <div className="text-sm font-semibold text-slate-800 mt-1">{item.type}</div>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-xs text-slate-500 font-medium">Analyzed At</div>
              <div className="text-sm font-semibold text-slate-800 mt-1">{item.displayTime || 'Recent'}</div>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-xs text-slate-500 font-medium">Risk Factors</div>
              <div className="text-sm font-semibold text-rose-600 mt-1">{item.riskCount || 0} Flags</div>
            </div>
          </div>

          {/* Explainability Breakdown */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-600" />
              <span>Why Did AITIE Give This Score?</span>
            </h4>

            <div className="space-y-2">
              {explainability.featureContributions.map((fc, idx) => (
                <div key={idx} className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs flex items-start gap-3">
                  {fc.type === 'RED' ? (
                    <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  ) : fc.type === 'AMBER' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  )}

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">{fc.name}</span>
                      <span className={`text-xs font-mono font-bold ${fc.impact > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {fc.impact > 0 ? `+${fc.impact}` : fc.impact} pts
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {fc.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-800">
              ℹ️ {explainability.disclaimer}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center">
          <span className="text-xs text-slate-400 font-mono">AITIE Research Prototype v1.0</span>
          <div className="flex gap-2">
            <button
              onClick={() => {
                onClose();
                if (onReanalyze) onReanalyze(item);
              }}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Re-Analyze Content</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-medium transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
