import React from 'react';
import { BookOpen, AlertTriangle, Cpu } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Paper Header Card */}
      <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-mono font-bold uppercase tracking-wider">
            Academic Research Prototype
          </span>
          <span className="text-xs text-slate-500 font-mono">College Research Demonstration</span>
        </div>

        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 leading-tight">
          AI Trust Intelligence Engine: A Multi-Modal Explainable Artificial Intelligence Framework for Digital Trust Assessment
        </h1>

        <p className="text-base text-blue-700 font-medium italic">
          "Verify Before You Trust."
        </p>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-6 text-xs text-slate-600 font-mono">
          <div><strong className="text-slate-900">Domain:</strong> Digital Trust & Cybersecurity</div>
          <div><strong className="text-slate-900">Framework:</strong> Multi-Modal XAI</div>
          <div><strong className="text-slate-900">Output Range:</strong> 0 – 100 Trust Score</div>
        </div>
      </div>

      {/* Abstract & Background */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <span>Research Paper Abstract</span>
          </h2>
          <p className="text-xs text-slate-700 leading-relaxed">
            The rapid proliferation of digital communication channels, automated phishing campaigns, social engineering lures, and synthetic media has eroded foundational digital trust. Existing cyber defense tools often operate as opaque "black-box" classifiers, providing binary risk labels without human-understandable justifications.
          </p>
          <p className="text-xs text-slate-700 leading-relaxed">
            This paper proposes the <strong>AI Trust Intelligence Engine (AITIE)</strong>, a unified multi-modal explainable AI framework for evaluating digital trust across web URLs, digital text/news/email, QR codes, and digital images. AITIE combines transparent domain feature extraction with a weighted Digital Trust Scoring algorithm (0–100) and an Explainability Layer (XAI) that provides explicit feature-level impact attributions.
          </p>
        </div>

        {/* Honest Research Disclaimer */}
        <div className="p-6 rounded-2xl bg-amber-50/80 border border-amber-200 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>Research Honesty Notice</span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            This web application is a <strong>2-hour college research prototype</strong> constructed to demonstrate the proposed paper's architecture, UI workflow, and explainability layer.
          </p>
          <ul className="text-[11px] text-slate-600 space-y-1.5 list-disc pl-4">
            <li>Feature extraction relies on transparent rule-based security engines rather than fully trained neural weights.</li>
            <li>BERT/RoBERTa and computer vision deepfake models are specified as future work.</li>
            <li>SHAP and LIME integration represent future model-level explainability milestones.</li>
          </ul>
        </div>
      </div>

      {/* Core Research Modules Summary Table */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-blue-600" />
          <span>Framework Modules Summary</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="font-bold text-blue-700 font-mono">Module 1 — Input Layer</div>
            <p className="text-slate-600">Supports selection across Website URLs, Text/News/Email, QR Codes, and Digital Images.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="font-bold text-blue-700 font-mono">Module 2 — URL Security</div>
            <p className="text-slate-600">Analyzes HTTPS, IP hosts, TLD risk, obfuscation dots, and sensitive keywords.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="font-bold text-blue-700 font-mono">Module 3 — Text NLP Risk</div>
            <p className="text-slate-600">Evaluates psychological urgency, reward lures, call-to-action commands, and caps density.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="font-bold text-blue-700 font-mono">Module 4 — QR Verification</div>
            <p className="text-slate-600">Decodes barcode matrix images and forwards extracted destination string to URL engine.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="font-bold text-blue-700 font-mono">Module 5 — Trust Engine</div>
            <p className="text-slate-600">Normalized 0–100 scoring with 4 categories (HIGHLY TRUSTED to HIGH RISK).</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="font-bold text-blue-700 font-mono">Module 6 — XAI Layer</div>
            <p className="text-slate-600">Generates human-readable rationale and feature attribution impact bars.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
