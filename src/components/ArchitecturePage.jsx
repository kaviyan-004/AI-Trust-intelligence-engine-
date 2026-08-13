import React, { useState } from 'react';
import { 
  GitFork, 
  Layers, 
  Cpu, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  Info, 
  Shield 
} from 'lucide-react';

export default function ArchitecturePage() {
  const [selectedStage, setSelectedStage] = useState('multimodal');

  const pipelineStages = [
    {
      id: 'input',
      number: '1',
      title: 'Input Data Acquisition Layer',
      subtitle: 'Multi-Modal Digital Content Selection',
      icon: Layers,
      color: 'text-blue-600',
      borderColor: 'border-blue-300',
      bgColor: 'bg-blue-50',
      description: 'Collects digital payloads across four major modalities: Web URLs, news articles/emails/messages, QR code image files, and digital photographs.',
      modules: ['Module 1: Input Selection Engine']
    },
    {
      id: 'preprocessing',
      number: '2',
      title: 'Data Preprocessing & Normalization',
      subtitle: 'Payload Sanitization & Matrix Decoding',
      icon: Cpu,
      color: 'text-blue-600',
      borderColor: 'border-blue-300',
      bgColor: 'bg-blue-50',
      description: 'Sanitizes string inputs, extracts query parameters, parses hostnames, decodes QR matrix barcodes into raw URLs, and tokenizes NLP text sequences.',
      modules: ['URL Parser & Host Normalizer', 'jsQR Barcode Matrix Reader', 'NLP Text Tokenizer']
    },
    {
      id: 'multimodal',
      number: '3',
      title: 'Multi-Modal AI Analysis Engine',
      subtitle: 'Parallel Feature Extraction Modules',
      icon: GitFork,
      color: 'text-blue-600',
      borderColor: 'border-blue-500',
      bgColor: 'bg-blue-50/80',
      description: 'Executes transparent rule-based feature extractors across distinct domain modules to produce granular security indicators.',
      subModules: [
        { name: 'URL Security Engine', desc: 'Protocol check, IP detection, keyword lure matching, domain dots, TLD risk, and symbol entropy.', status: 'Active Prototype' },
        { name: 'NLP Content Engine', desc: 'Urgency language detection, reward lure matching, CTA extraction, and capital intensity.', status: 'Active Prototype' },
        { name: 'QR Verification Pipeline', desc: 'Matrix decoding and destination URL chaining to down-stream security engine.', status: 'Active Prototype' },
        { name: 'Image Deepfake Engine', desc: 'Planned spatial frequency & biological landmark deep learning model.', status: 'Future Scope' }
      ]
    },
    {
      id: 'score',
      number: '4',
      title: 'Digital Trust Score Engine',
      subtitle: 'Unified Weight Aggregation & Classification',
      icon: ShieldCheck,
      color: 'text-emerald-600',
      borderColor: 'border-emerald-300',
      bgColor: 'bg-emerald-50',
      description: 'Calculates normalized 0–100 Digital Trust Score using transparent weighted mathematical aggregation and maps assets to 4 trust categories (HIGHLY TRUSTED, TRUSTED, SUSPICIOUS, HIGH RISK).',
      modules: ['Module 5: Digital Trust Score Aggregator']
    },
    {
      id: 'explainability',
      number: '5',
      title: 'Explainability Layer (XAI)',
      subtitle: 'Feature-Level Impact Rationale',
      icon: Sparkles,
      color: 'text-amber-600',
      borderColor: 'border-amber-300',
      bgColor: 'bg-amber-50',
      description: 'Transforms mathematical weights into plain-language explanations ("Why did AITIE give this score?") and generates feature attribution impact visualization bars.',
      modules: ['Module 6: Explainability Layer (Future SHAP/LIME Integration)']
    },
    {
      id: 'output',
      number: '6',
      title: 'Final Output & Dashboard Storage',
      subtitle: 'Interactive UI & Local Persistence',
      icon: CheckCircle2,
      color: 'text-emerald-600',
      borderColor: 'border-emerald-300',
      bgColor: 'bg-emerald-50',
      description: 'Renders circular score gauges, positive/risk indicator bullet lists, and persists historical scan results into browser localStorage for audit tracking.',
      modules: ['Module 7: Cybersecurity Dashboard']
    }
  ];

  const currentInfo = pipelineStages.find(s => s.id === selectedStage) || pipelineStages[2];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono font-semibold">
          <GitFork className="w-3.5 h-3.5 text-blue-600" />
          <span>Research Architecture Specification</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
          AITIE System Flow & Framework Architecture
        </h2>
        <p className="text-sm text-slate-600">
          Conceptual 6-stage pipeline design as proposed in: <em>"AI Trust Intelligence Engine: A Multi-Modal Explainable Artificial Intelligence Framework for Digital Trust Assessment."</em>
        </p>
      </div>

      {/* Visual Pipeline Flow Diagram */}
      <div className="p-6 md:p-8 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-6">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 font-mono">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
          Pipeline Flow Diagram (Interactive Stage Selector)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-3 relative">
          {pipelineStages.map((stage, idx) => {
            const IconComp = stage.icon;
            const isSelected = selectedStage === stage.id;

            return (
              <div key={stage.id} className="relative flex flex-col items-center">
                <button
                  onClick={() => setSelectedStage(stage.id)}
                  className={`w-full p-4 rounded-xl text-center flex flex-col items-center gap-2 transition-all border cursor-pointer ${
                    isSelected
                      ? `${stage.borderColor} ${stage.bgColor} ring-2 ring-blue-600/20 shadow-xs transform scale-105`
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center font-bold text-xs ${stage.color}`}>
                    {stage.number}
                  </div>
                  <IconComp className={`w-5 h-5 ${stage.color}`} />
                  <span className="text-xs font-bold text-slate-800 line-clamp-2 leading-tight">
                    {stage.title}
                  </span>
                </button>

                {/* Connector Arrow for Desktop */}
                {idx < pipelineStages.length - 1 && (
                  <div className="hidden md:block absolute -right-3 top-1/2 transform -translate-y-1/2 z-10 text-slate-400 font-bold">
                    →
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Stage Detail Card */}
      <div className="p-6 md:p-8 rounded-2xl bg-white border border-blue-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center font-bold ${currentInfo.color}`}>
              {currentInfo.number}
            </div>
            <div>
              <span className="text-xs font-mono text-blue-600 uppercase tracking-wider font-semibold">
                Stage {currentInfo.number} Technical Specifications
              </span>
              <h3 className="text-xl font-bold text-slate-900">
                {currentInfo.title}
              </h3>
            </div>
          </div>

          <span className="text-xs text-slate-600 font-mono bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
            {currentInfo.subtitle}
          </span>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          {currentInfo.description}
        </p>

        {/* Render submodules if stage 3 */}
        {currentInfo.subModules && (
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">
              Module 3 — Parallel Multi-Modal Analysis Engines
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentInfo.subModules.map((sm, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{sm.name}</span>
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${sm.status.includes('Active') ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-blue-50 text-blue-700 border-blue-300'}`}>
                      {sm.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {sm.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between text-xs text-blue-900">
          <span className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-blue-600" />
            <span>Click any numbered stage above to view its internal processing details.</span>
          </span>
          <span className="font-mono text-blue-700 font-bold">AITIE XAI v1.0</span>
        </div>
      </div>
    </div>
  );
}
