import React from 'react';
import { Image as ImageIcon, Cpu, Sparkles, AlertCircle, Layers, ShieldAlert, ArrowRight } from 'lucide-react';

export default function ImageModuleCard() {
  return (
    <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-6">
      {/* Header Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs">
            <ImageIcon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-mono uppercase tracking-wider font-bold">
                Module 9 Specification
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 text-[10px] font-mono uppercase tracking-wider font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-600" /> Future Research Module
              </span>
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 mt-1">
              AI Image & Deepfake Artifact Detection Engine
            </h3>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs text-slate-500 font-mono">Proposed Pipeline</span>
          <div className="text-sm font-bold text-blue-600 font-mono">Computer Vision / Deep Learning</div>
        </div>
      </div>

      {/* Research Honesty Banner */}
      <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider">
            Research Honesty & Prototype Scope
          </h4>
          <p className="text-xs text-slate-700 leading-relaxed">
            In accordance with academic prototype standards, deepfake image classification models (CNNs, Vision Transformers) are currently marked as <strong>Future Implementation</strong>. The specification below details the proposed research architecture for multi-modal image authentication without outputting synthetic or fake detection metrics.
          </p>
        </div>
      </div>

      {/* Proposed Architectural Pipeline Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center gap-2 text-blue-700 font-bold text-xs">
            <Layers className="w-4 h-4 text-blue-600" />
            <span>1. Frequency Domain Noise</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Discrete Cosine Transform (DCT) & Fast Fourier Transform (FFT) analysis to uncover GAN generator grid artifacts and high-frequency spectral anomalies.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center gap-2 text-blue-700 font-bold text-xs">
            <Cpu className="w-4 h-4 text-blue-600" />
            <span>2. Facial Landmark & Biometrics</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Examines facial symmetry, corneal specular reflections, biological blinking dynamics, and illumination inconsistency across key landmarks.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center gap-2 text-blue-700 font-bold text-xs">
            <ShieldAlert className="w-4 h-4 text-blue-600" />
            <span>3. EXIF & Compression Artifacts</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Forensic analysis of JPEG quantization tables, camera EXIF metadata integrity, and double-compression error level analysis (ELA).
          </p>
        </div>
      </div>

      {/* Interactive Mock Upload Area with Explicit Coming Soon overlay */}
      <div className="p-8 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 text-center space-y-3 relative overflow-hidden">
        <div className="w-12 h-12 mx-auto rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 shadow-2xs">
          <ImageIcon className="w-6 h-6 text-slate-500" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-800">
            Image Upload Interface (Deepfake Engine Module)
          </h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
            Accepts JPEG, PNG, WebP digital images up to 25MB for deep learning forensic evaluation.
          </p>
        </div>

        <div className="pt-2">
          <button
            disabled
            className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-400 text-xs font-bold cursor-not-allowed border border-slate-200 flex items-center gap-2 mx-auto"
          >
            <span>Future Module Disabled</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
