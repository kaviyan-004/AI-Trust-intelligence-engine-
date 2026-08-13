import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  FileText, 
  QrCode, 
  Image as ImageIcon, 
  ShieldCheck, 
  AlertOctagon, 
  CheckCircle2, 
  Sparkles, 
  Upload, 
  Terminal, 
  Info, 
  AlertTriangle, 
  Copy, 
  Check, 
  Shield, 
  Lock, 
  AlertCircle, 
  Server, 
  Activity, 
  ArrowRight, 
  ExternalLink 
} from 'lucide-react';
import { validateURL } from '../services/urlAnalyzer';
import { fetchLiveURLAnalysis } from '../services/liveUrlService';
import { analyzeText } from '../services/textAnalyzer';
import { decodeAndAnalyzeQR, getDemoQRData } from '../services/qrAnalyzer';
import { evaluateTrustScore, buildExplainabilityLayer } from '../services/trustEngine';
import { saveHistoryItem } from '../services/historyStorage';
import ImageModuleCard from './ImageModuleCard';

export default function AnalyzeWorkspace({ activeSubTab, setActiveSubTab, presetInput, onScanComplete }) {
  const [urlInput, setUrlInput] = useState('');
  const [textInput, setTextInput] = useState('');
  const [qrFile, setQrFile] = useState(null);
  
  const [validationError, setValidationError] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [copiedReport, setCopiedReport] = useState(false);
  
  const [analysisResult, setAnalysisResult] = useState(null);
  const [explainability, setExplainability] = useState(null);

  useEffect(() => {
    if (presetInput) {
      if (presetInput.type === 'url') {
        setActiveSubTab('url');
        setUrlInput(presetInput.value);
        runScan('url', presetInput.value);
      } else if (presetInput.type === 'text') {
        setActiveSubTab('text');
        setTextInput(presetInput.value);
        runScan('text', presetInput.value);
      }
    }
  }, [presetInput]);

  const liveScanSteps = [
    'Checking URL structure...',
    'Checking DNS resolution...',
    'Checking HTTPS connectivity...',
    'Checking redirect chain...',
    'Checking Google Safe Browsing...',
    'Checking VirusTotal intelligence...',
    'Combining real-time security signals...'
  ];

  const runScan = (type, val = null) => {
    setValidationError(null);
    setCopiedReport(false);

    if (type === 'url') {
      const target = val || urlInput;
      const validCheck = validateURL(target);
      if (!validCheck.isValid) {
        setValidationError(validCheck.errorMessage);
        return;
      }
    }

    setIsScanning(true);
    setScanStep(0);
    setAnalysisResult(null);
    setExplainability(null);

    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step < liveScanSteps.length) {
        setScanStep(step);
      } else {
        clearInterval(interval);
        finishAnalysis(type, val);
      }
    }, 280);
  };

  const finishAnalysis = async (type, val) => {
    let result = null;

    if (type === 'url') {
      const target = val || urlInput || 'https://www.microsoft.com';
      result = await fetchLiveURLAnalysis(target);
    } else if (type === 'text') {
      const target = val || textInput || 'Please verify your credentials immediately.';
      result = analyzeText(target);
    } else if (type === 'qr') {
      if (val === 'safe_qr') {
        const demo = getDemoQRData('safe');
        result = demo.analysis;
        result.decodedData = demo.decodedData;
      } else if (val === 'suspicious_qr') {
        const demo = getDemoQRData('suspicious');
        result = demo.analysis;
        result.decodedData = demo.decodedData;
      } else if (qrFile) {
        const decoded = await decodeAndAnalyzeQR(qrFile);
        if (decoded.success) {
          result = decoded.analysis;
          result.decodedData = decoded.decodedData;
        } else {
          result = {
            rawInput: qrFile.name,
            type: 'QR Code',
            score: 45,
            findings: [
              { id: 'qr_decode_warn', category: 'SECURITY', name: 'Unclear QR Matrix', status: 'WARNING', impact: -15, description: decoded.error }
            ],
            positiveFactors: [],
            riskFactors: ['Could not reliably parse QR barcode matrix. Please try preset demo.'],
            metrics: {}
          };
        }
      } else {
        const demo = getDemoQRData('safe');
        result = demo.analysis;
        result.decodedData = demo.decodedData;
      }
    }

    if (result && result.isValid !== false) {
      const evalData = evaluateTrustScore(result.score);
      const xai = buildExplainabilityLayer(result);
      
      const fullRes = {
        ...result,
        ...evalData,
        explainability: xai
      };

      setAnalysisResult(fullRes);
      setExplainability(xai);

      // Save to local storage history
      saveHistoryItem(fullRes);

      if (onScanComplete) {
        onScanComplete();
      }
    } else if (result && result.isValid === false) {
      setValidationError(result.errorMessage || 'Invalid input.');
    }

    setIsScanning(false);
  };

  const handleQRFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setQrFile(file);
      runScan('qr', null);
    }
  };

  const handleLoadDemo = (presetKey) => {
    if (presetKey === 'safe_url') {
      setActiveSubTab('url');
      setUrlInput('https://www.microsoft.com');
      runScan('url', 'https://www.microsoft.com');
    } else if (presetKey === 'phishing_url') {
      setActiveSubTab('url');
      setUrlInput('http://secure-login-example.xyz/verify');
      runScan('url', 'http://secure-login-example.xyz/verify');
    } else if (presetKey === 'scam_text') {
      setActiveSubTab('text');
      const text = 'Congratulations! You have won ₹50,000. Click immediately to claim your reward.';
      setTextInput(text);
      runScan('text', text);
    } else if (presetKey === 'safe_text') {
      setActiveSubTab('text');
      const text = "Hi Team, Please find the weekly project progress report attached. Let's discuss in tomorrow's sync.";
      setTextInput(text);
      runScan('text', text);
    } else if (presetKey === 'safe_qr') {
      setActiveSubTab('qr');
      runScan('qr', 'safe_qr');
    } else if (presetKey === 'phishing_qr') {
      setActiveSubTab('qr');
      runScan('qr', 'suspicious_qr');
    }
  };

  const handleCopyReport = () => {
    if (!analysisResult || !explainability) return;

    const reportText = `AITIE URL SECURITY INTELLIGENCE REPORT
====================================
URL: ${analysisResult.rawInput}
Analysis Timestamp: ${new Date().toISOString()}

DIGITAL TRUST SCORE: ${analysisResult.score}/100
Trust Category: ${explainability.evaluation.level}
Risk Level: ${explainability.evaluation.riskCategory}

LIVE SECURITY STATUS:
- DNS Resolution: ${analysisResult.dns?.resolved ? '✓ Resolved (' + (analysisResult.dns.primaryIp || 'A Record OK') + ')' : '🔴 Resolution Failed'}
- HTTPS Connectivity: ${analysisResult.connectivity?.reachable ? '✓ Reachable (HTTP ' + (analysisResult.connectivity.statusCode || 200) + ')' : '🔴 Unreachable'}
- Redirects: ${analysisResult.connectivity?.redirectCount || 0} redirects

THREAT INTELLIGENCE:
- Google Safe Browsing: ${analysisResult.safeBrowsing?.matched ? '🔴 THREAT DETECTED' : analysisResult.safeBrowsing?.available ? '✓ No known threat match' : '⚠ API Not Configured'}
- VirusTotal: ${analysisResult.virusTotal?.available ? `Malicious: ${analysisResult.virusTotal.malicious}, Harmless: ${analysisResult.virusTotal.harmless}` : '⚠ API Not Configured'}

SECURITY VERDICT:
${explainability.evaluation.verdictTitle}
${explainability.evaluation.verdictDescription}

RECOMMENDED ACTION:
${explainability.evaluation.recommendedAction}

====================================
AITIE Real-Time Security Intelligence Prototype`;

    navigator.clipboard.writeText(reportText);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 3000);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono font-semibold">
          <Activity className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
          <span>Real-Time URL Security Intelligence Prototype</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
          URL Security Intelligence
        </h2>
        <p className="text-sm text-slate-600">
          Analyze website URLs for structural indicators, live DNS/HTTPS connectivity, and threat intelligence API signals.
        </p>
      </div>

      {/* Module Selection Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Option A: Website URL */}
        <button
          onClick={() => { setActiveSubTab('url'); setValidationError(null); }}
          className={`p-4 rounded-xl bg-white text-left transition-all border cursor-pointer ${
            activeSubTab === 'url'
              ? 'border-blue-600 ring-2 ring-blue-600/20 shadow-xs'
              : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <Globe className={`w-6 h-6 ${activeSubTab === 'url' ? 'text-blue-600' : 'text-slate-400'}`} />
            <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              Module 2
            </span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 mt-3">Website URL</h3>
          <p className="text-xs text-slate-500 mt-0.5">Live DNS, HTTPS & Threat Intel</p>
        </button>

        {/* Option B: Text / News */}
        <button
          onClick={() => { setActiveSubTab('text'); setValidationError(null); }}
          className={`p-4 rounded-xl bg-white text-left transition-all border cursor-pointer ${
            activeSubTab === 'text'
              ? 'border-blue-600 ring-2 ring-blue-600/20 shadow-xs'
              : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <FileText className={`w-6 h-6 ${activeSubTab === 'text' ? 'text-blue-600' : 'text-slate-400'}`} />
            <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              Module 3
            </span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 mt-3">Text / News</h3>
          <p className="text-xs text-slate-500 mt-0.5">Urgency, reward lures, CTA</p>
        </button>

        {/* Option C: QR Code */}
        <button
          onClick={() => { setActiveSubTab('qr'); setValidationError(null); }}
          className={`p-4 rounded-xl bg-white text-left transition-all border cursor-pointer ${
            activeSubTab === 'qr'
              ? 'border-blue-600 ring-2 ring-blue-600/20 shadow-xs'
              : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <QrCode className={`w-6 h-6 ${activeSubTab === 'qr' ? 'text-blue-600' : 'text-slate-400'}`} />
            <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              Module 4
            </span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 mt-3">QR Code</h3>
          <p className="text-xs text-slate-500 mt-0.5">Decode & evaluate URL</p>
        </button>

        {/* Option D: Digital Image */}
        <button
          onClick={() => { setActiveSubTab('image'); setValidationError(null); }}
          className={`p-4 rounded-xl bg-white text-left transition-all border cursor-pointer ${
            activeSubTab === 'image'
              ? 'border-blue-600 ring-2 ring-blue-600/20 shadow-xs'
              : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <ImageIcon className={`w-6 h-6 ${activeSubTab === 'image' ? 'text-blue-600' : 'text-slate-400'}`} />
            <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
              Module 9
            </span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 mt-3">Digital Image</h3>
          <p className="text-xs text-slate-500 mt-0.5">Deepfake CV (Future)</p>
        </button>
      </div>

      {/* Preset Demo Bar */}
      <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-600 font-bold flex items-center gap-1.5">
          <Terminal className="w-3.5 h-3.5 text-blue-600" />
          <span>Try a demo (Runs real pipeline):</span>
        </span>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleLoadDemo('safe_url')}
            className="px-3 py-1 rounded-lg bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200 hover:border-emerald-300 transition-all font-mono font-semibold cursor-pointer"
          >
            🌐 Safe URL (Microsoft)
          </button>
          <button
            onClick={() => handleLoadDemo('phishing_url')}
            className="px-3 py-1 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-300 transition-all font-mono font-semibold cursor-pointer"
          >
            ⚠️ Phishing URL
          </button>
          <button
            onClick={() => handleLoadDemo('scam_text')}
            className="px-3 py-1 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-300 transition-all font-mono font-semibold cursor-pointer"
          >
            📰 Scam Text (WhatsApp)
          </button>
          <button
            onClick={() => handleLoadDemo('safe_qr')}
            className="px-3 py-1 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-300 transition-all font-mono font-semibold cursor-pointer"
          >
            📱 Safe QR Demo
          </button>
        </div>
      </div>

      {/* Validation Error Banner */}
      {validationError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-xs text-rose-800 animate-in fade-in duration-200">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span className="font-semibold">{validationError}</span>
        </div>
      )}

      {/* Input Workspace Box */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
        {activeSubTab === 'url' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-600" />
                <span>MODULE 2 — REAL-TIME URL SECURITY INTELLIGENCE</span>
              </label>
              <span className="text-[11px] text-slate-500 font-mono">
                Live Internet & Threat Intel Checks
              </span>
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder="Enter URL to analyze (e.g. https://www.microsoft.com)..."
                value={urlInput}
                onChange={(e) => { setUrlInput(e.target.value); setValidationError(null); }}
                onKeyDown={(e) => e.key === 'Enter' && runScan('url')}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 font-mono shadow-2xs"
              />
              {urlInput && (
                <button
                  onClick={() => { setUrlInput(''); setValidationError(null); }}
                  className="absolute right-3 top-3 text-xs text-slate-400 hover:text-slate-600 font-semibold cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => runScan('url')}
                disabled={isScanning}
                className="flex-1 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>ANALYZE URL</span>
              </button>
              {urlInput && (
                <button
                  onClick={() => { setUrlInput(''); setValidationError(null); setAnalysisResult(null); }}
                  className="px-5 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm border border-slate-300 transition-all cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        {activeSubTab === 'text' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <span>MODULE 3 — NLP CONTENT RISK ANALYSIS</span>
              </label>
              <span className="text-[11px] text-slate-500 font-mono">
                Prototype NLP Risk Analysis
              </span>
            </div>

            <textarea
              rows={4}
              placeholder="Paste email text, news article, WhatsApp message, or SMS lure here..."
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 leading-relaxed shadow-2xs"
            />

            <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
              <span>Length: {textInput.length} characters</span>
              <span>Words: {textInput.split(/\s+/).filter(Boolean).length}</span>
            </div>

            <button
              onClick={() => runScan('text')}
              disabled={isScanning}
              className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Analyze Content Trust</span>
            </button>
          </div>
        )}

        {activeSubTab === 'qr' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <QrCode className="w-4 h-4 text-blue-600" />
                <span>MODULE 4 — QR CODE PIPELINE VERIFICATION</span>
              </label>
              <span className="text-[11px] text-slate-500 font-mono">
                QR Image → Decode → Extract URL → URL Engine
              </span>
            </div>

            <div className="p-6 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/60 text-center space-y-3">
              <Upload className="w-8 h-8 text-blue-600 mx-auto" />
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Upload or Drag QR Code Image
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Supports PNG, JPG, WebP images containing QR barcode matrix.
                </p>
              </div>

              <input
                type="file"
                accept="image/*"
                onChange={handleQRFileChange}
                className="hidden"
                id="qr-upload-input"
              />

              <label
                htmlFor="qr-upload-input"
                className="px-4 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer inline-block shadow-2xs"
              >
                Browse Image File
              </label>
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500">Or test demo QR workflow:</span>
              <div className="flex gap-2">
                <button
                  onClick={() => runScan('qr', 'safe_qr')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 text-xs font-semibold cursor-pointer"
                >
                  Safe QR Demo
                </button>
                <button
                  onClick={() => runScan('qr', 'suspicious_qr')}
                  className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 text-xs font-semibold cursor-pointer"
                >
                  Suspicious QR Demo
                </button>
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'image' && <ImageModuleCard />}
      </div>

      {/* Live Status Progress Bar */}
      {isScanning && (
        <div className="p-8 rounded-2xl bg-white border border-blue-300 relative overflow-hidden space-y-4 text-center shadow-sm">
          <div className="radar-line" />
          <div className="flex items-center justify-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping" />
            <span className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
              ● LIVE ANALYSIS IN PROGRESS
            </span>
          </div>
          <div>
            <h4 className="text-base font-extrabold text-slate-900">
              AITIE Real-Time Security Intelligence
            </h4>
            <p className="text-xs text-blue-600 font-mono font-semibold mt-1">
              {liveScanSteps[scanStep]}
            </p>
          </div>
        </div>
      )}

      {/* Real-Time Results Section */}
      {analysisResult && explainability && !isScanning && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Header Status Bar */}
          <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-xs font-mono font-bold text-slate-800 uppercase tracking-wider">
                ● LIVE ANALYSIS COMPLETE
              </span>
              <span className="text-xs text-slate-400">|</span>
              <span className="text-xs text-slate-500 font-mono">
                {new Date(analysisResult.timestamp || Date.now()).toLocaleTimeString()}
              </span>
            </div>

            <button
              onClick={handleCopyReport}
              className="px-3.5 py-1.5 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {copiedReport ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedReport ? 'Report Copied!' : 'Copy Report'}</span>
            </button>
          </div>

          {/* DIGITAL TRUST SCORE Centerpiece */}
          <div className="p-6 md:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              
              {/* Left: Score Gauge */}
              <div className="flex flex-col items-center justify-center text-center space-y-3 p-4 bg-slate-50/60 rounded-xl border border-slate-200">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
                  DIGITAL TRUST SCORE
                </span>

                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      className="text-slate-200"
                      strokeWidth="8"
                      stroke="currentColor"
                      fill="transparent"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      strokeWidth="8"
                      strokeDasharray={264}
                      strokeDashoffset={264 - (264 * analysisResult.score) / 100}
                      strokeLinecap="round"
                      stroke={analysisResult.explainability.evaluation.hexColor}
                      fill="transparent"
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>

                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-black font-mono text-slate-900">
                      {analysisResult.score}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider font-bold">
                      / 100
                    </span>
                  </div>
                </div>

                <span
                  className="px-3.5 py-1 rounded-full text-xs font-black tracking-wider uppercase border shadow-2xs"
                  style={{
                    backgroundColor: `${analysisResult.explainability.evaluation.hexColor}15`,
                    color: analysisResult.explainability.evaluation.hexColor,
                    borderColor: `${analysisResult.explainability.evaluation.hexColor}40`
                  }}
                >
                  {analysisResult.explainability.evaluation.level}
                </span>

                <span className="text-[11px] text-slate-500 font-mono">
                  {analysisResult.explainability.evaluation.analysisStatus}
                </span>
              </div>

              {/* Right: Assessment Result */}
              <div className="md:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-500 uppercase font-mono tracking-wider font-bold">
                      ASSESSMENT RESULT
                    </span>
                    <h3 className="text-2xl font-extrabold text-slate-900">
                      {analysisResult.explainability.evaluation.riskCategory}
                    </h3>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-slate-500 font-mono">Risk Level</span>
                    <div className="text-sm font-bold text-blue-600 font-mono">
                      {analysisResult.score >= 90 ? 'LOW' : analysisResult.score >= 70 ? 'LOW-MODERATE' : analysisResult.score >= 40 ? 'MODERATE' : 'CRITICAL'}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  "{analysisResult.explainability.evaluation.summaryText}"
                </p>

                {/* Positive vs Risk Factors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>POSITIVE INDICATORS ({analysisResult.positiveFactors.length})</span>
                    </div>
                    <ul className="text-xs text-slate-700 space-y-1 pl-1">
                      {analysisResult.positiveFactors.map((pf, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-emerald-600 font-bold">✓</span> {pf}
                        </li>
                      ))}
                      {analysisResult.positiveFactors.length === 0 && (
                        <li className="text-slate-400 italic">No positive factors identified</li>
                      )}
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-rose-50/60 border border-rose-200 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-rose-800">
                      <AlertOctagon className="w-4 h-4 text-rose-600" />
                      <span>RISK INDICATORS ({analysisResult.riskFactors.length})</span>
                    </div>
                    <ul className="text-xs text-slate-700 space-y-1 pl-1">
                      {analysisResult.riskFactors.map((rf, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-rose-600 font-bold">⚠</span> {rf}
                        </li>
                      ))}
                      {analysisResult.riskFactors.length === 0 && (
                        <li className="text-emerald-700 font-medium italic">No critical risk flags detected</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* LIVE SECURITY STATUS & THREAT INTELLIGENCE PANELS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* LIVE SECURITY STATUS */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono flex items-center gap-2">
                  <Server className="w-4 h-4 text-blue-600" />
                  <span>LIVE SECURITY STATUS</span>
                </h3>
                <span className="text-xs font-mono text-slate-500">Live Network Checks</span>
              </div>

              <div className="space-y-3 text-xs">
                {/* DNS */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-900">DNS Resolution</div>
                    <div className="text-slate-500 text-[11px]">
                      {analysisResult.dns?.resolved ? `A Record: ${analysisResult.dns.primaryIp || 'OK'} (${analysisResult.dns.responseTimeMs}ms)` : (analysisResult.dns?.reason || 'DNS check failed')}
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded font-mono font-bold text-[11px] ${analysisResult.dns?.resolved ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                    {analysisResult.dns?.resolved ? '✓ Resolved' : '🔴 Failed'}
                  </span>
                </div>

                {/* HTTPS Connectivity */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-900">HTTPS Reachability</div>
                    <div className="text-slate-500 text-[11px]">
                      {analysisResult.connectivity?.reachable ? `HTTP ${analysisResult.connectivity.statusCode || 200} in ${analysisResult.connectivity.responseTimeMs}ms` : (analysisResult.connectivity?.reason || 'Unreachable')}
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded font-mono font-bold text-[11px] ${analysisResult.connectivity?.reachable ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                    {analysisResult.connectivity?.reachable ? '✓ Reachable' : '⚠ Unreachable'}
                  </span>
                </div>

                {/* Redirects */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-900">Redirect Analysis</div>
                    <div className="text-slate-500 text-[11px]">
                      {analysisResult.connectivity?.redirectCount || 0} redirects | Final Host: {analysisResult.connectivity?.finalDomain || 'Same'}
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded font-mono font-bold text-[11px] ${analysisResult.connectivity?.domainChanged ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'}`}>
                    {analysisResult.connectivity?.domainChanged ? '⚠ Host Changed' : '✓ Standard'}
                  </span>
                </div>
              </div>
            </div>

            {/* THREAT INTELLIGENCE */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>THREAT INTELLIGENCE</span>
                </h3>
                <span className="text-xs font-mono text-slate-500">API Index Lookup</span>
              </div>

              <div className="space-y-3 text-xs">
                {/* Google Safe Browsing */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">Google Safe Browsing</span>
                    <span className={`px-2.5 py-0.5 rounded font-mono font-bold text-[10px] ${analysisResult.safeBrowsing?.matched ? 'bg-rose-100 text-rose-800' : analysisResult.safeBrowsing?.available ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                      {analysisResult.safeBrowsing?.matched ? '🔴 Threat Detected' : analysisResult.safeBrowsing?.available ? '✓ No Threat Match' : '⚠ API Not Configured'}
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px]">
                    {analysisResult.safeBrowsing?.matched ? `Threat category: ${analysisResult.safeBrowsing.threatTypes.join(', ')}` : (analysisResult.safeBrowsing?.message || 'No known threat match detected in index.')}
                  </p>
                </div>

                {/* VirusTotal */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">VirusTotal Intelligence</span>
                    <span className={`px-2.5 py-0.5 rounded font-mono font-bold text-[10px] ${analysisResult.virusTotal?.malicious > 0 ? 'bg-rose-100 text-rose-800' : analysisResult.virusTotal?.available ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                      {analysisResult.virusTotal?.malicious > 0 ? `🔴 ${analysisResult.virusTotal.malicious} Malicious` : analysisResult.virusTotal?.available ? '✓ No Threat Match' : '⚠ API Not Configured'}
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px]">
                    {analysisResult.virusTotal?.available ? `Malicious: ${analysisResult.virusTotal.malicious} | Suspicious: ${analysisResult.virusTotal.suspicious} | Harmless: ${analysisResult.virusTotal.harmless}` : (analysisResult.virusTotal?.message || 'Threat Intelligence API key not configured.')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* LOCAL URL ANALYSIS & TECHNICAL PANEL */}
          {analysisResult.parsedDetails && (
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider font-mono flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-blue-600" />
                  <span>LOCAL URL ANALYSIS & TECHNICAL INSPECTION</span>
                </h3>
                <span className="text-xs font-mono text-slate-500">Structural Extractors</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                <div className="space-y-2">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Protocol</span>
                    <span className="font-bold text-slate-900">{analysisResult.parsedDetails.protocol}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Hostname</span>
                    <span className="font-bold text-slate-900 truncate max-w-[180px]">{analysisResult.parsedDetails.hostname}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Registered Domain</span>
                    <span className="font-bold text-slate-900">{analysisResult.parsedDetails.domain}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Subdomains</span>
                    <span className="font-bold text-slate-900">{analysisResult.parsedDetails.subdomain}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">TLD Extension</span>
                    <span className="font-bold text-slate-900">{analysisResult.parsedDetails.tld}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">URL Length</span>
                    <span className="font-bold text-slate-900">{analysisResult.parsedDetails.urlLength} chars</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Dots & Hyphens</span>
                    <span className="font-bold text-slate-900">{analysisResult.parsedDetails.dotCount} dots / {analysisResult.parsedDetails.hyphenCount} hyphens</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Raw IP Host</span>
                    <span className="font-bold text-slate-900">{analysisResult.parsedDetails.isIpAddress ? 'Yes (Risk)' : 'No (Clean)'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Keywords Detected</span>
                    <span className="font-bold text-slate-900">{analysisResult.parsedDetails.foundKeywords?.join(', ') || 'None'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECURITY VERDICT & RECOMMENDATIONS */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-2xs" style={{ backgroundColor: explainability.evaluation.hexColor }}>
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-mono text-slate-500 uppercase tracking-wider font-bold">
                  SECURITY VERDICT
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {explainability.evaluation.verdictTitle}
                </h3>
              </div>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              {explainability.evaluation.verdictDescription}
            </p>

            <div className="p-4 rounded-xl bg-blue-50/80 border border-blue-200 space-y-1">
              <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wider font-mono">
                SECURITY RECOMMENDATION
              </h4>
              <p className="text-xs text-blue-800 leading-relaxed font-medium">
                "{explainability.evaluation.recommendedAction}"
              </p>
            </div>
          </div>

          {/* DATA SOURCES USED */}
          {analysisResult.dataSourcesUsed && (
            <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-3">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
                DATA SOURCES UTILIZED
              </h4>
              <div className="flex flex-wrap gap-2 text-xs">
                {analysisResult.dataSourcesUsed.map((ds, idx) => (
                  <div key={idx} className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${ds.available ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    <span className="font-semibold text-slate-800">{ds.name}:</span>
                    <span className="font-mono text-slate-600">{ds.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EXPLAINABILITY LAYER Panel */}
          <div className="p-6 md:p-8 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-mono font-bold uppercase tracking-wider">
                    MODULE 6 — XAI LAYER
                  </span>
                  <span className="text-xs text-slate-500 font-mono">Rule-Based Feature Attribution</span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 mt-1">
                  WHY DID AITIE GIVE THIS SCORE?
                </h3>
              </div>

              <span className="text-xs text-slate-500 font-mono font-bold">
                Score: {analysisResult.score}/100 ({analysisResult.explainability.evaluation.level})
              </span>
            </div>

            {/* Reason list */}
            <div className="space-y-2.5">
              {explainability.featureContributions.map((fc, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    {fc.status === 'RISK' ? (
                      <span className="w-3 h-3 rounded-full bg-rose-600 mt-1 shrink-0" />
                    ) : fc.status === 'WARNING' ? (
                      <span className="w-3 h-3 rounded-full bg-amber-600 mt-1 shrink-0" />
                    ) : (
                      <span className="w-3 h-3 rounded-full bg-emerald-600 mt-1 shrink-0" />
                    )}

                    <div>
                      <div className="text-xs font-bold text-slate-900">{fc.name}</div>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        {fc.description}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className={`text-xs font-mono font-bold ${fc.impact > 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {fc.impact > 0 ? `+${fc.impact}` : fc.impact} pts
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Research Honesty Notice */}
            <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-center justify-between">
              <span>ℹ️ {explainability.disclaimer}</span>
              <span className="font-mono text-[10px] text-blue-700 font-bold uppercase">Academic Specification</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
