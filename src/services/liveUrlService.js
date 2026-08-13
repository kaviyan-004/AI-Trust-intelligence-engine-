import { analyzeURL, validateURL } from './urlAnalyzer';

/**
 * AITIE Real-Time URL Security Intelligence Service
 * Combines Local Feature Extraction + Live Web Checks + Threat Intelligence APIs.
 */

export async function fetchLiveURLAnalysis(urlStr) {
  // Step 1: Run Local URL Feature Analysis
  const localResult = analyzeURL(urlStr);
  if (!localResult.isValid) {
    return localResult;
  }

  let liveData = null;
  let backendReachable = false;

  // Step 2: Query Express Backend API for Live Internet Checks
  try {
    const response = await fetch('/api/analyze-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: urlStr })
    });

    if (response.ok) {
      liveData = await response.json();
      backendReachable = true;
    }
  } catch (err) {
    console.warn('[AITIE Live Service] Backend API server unreachable. Relying on client-side local engine.', err);
  }

  // Fallback defaults if backend was unreachable
  const dns = liveData?.dns || { status: 'UNAVAILABLE', resolved: false, reason: 'Backend server offline' };
  const connectivity = liveData?.connectivity || { status: 'UNAVAILABLE', reachable: false, reason: 'Backend server offline' };
  const safeBrowsing = liveData?.safeBrowsing || { available: false, status: 'NOT_CONFIGURED', message: 'Threat Intelligence API not configured' };
  const virusTotal = liveData?.virusTotal || { available: false, status: 'NOT_CONFIGURED', message: 'Threat Intelligence API not configured' };

  // Calculate Live Web Score (DNS + Connectivity + Redirects) (0 - 100)
  let liveWebScore = 100;
  const liveWebFindings = [];

  if (dns.resolved) {
    liveWebFindings.push({
      id: 'dns_ok',
      category: 'LIVE WEB',
      name: 'DNS Domain Resolution',
      status: 'PASS',
      impact: 10,
      description: `Domain successfully resolved to IP (${dns.primaryIp || 'A Record OK'}) in ${dns.responseTimeMs || 0}ms.`
    });
  } else if (dns.status === 'FAILED') {
    liveWebScore -= 30;
    liveWebFindings.push({
      id: 'dns_failed',
      category: 'LIVE WEB',
      name: 'DNS Resolution Failed',
      status: 'RISK',
      impact: -30,
      description: 'Domain failed to resolve to a valid IP address.'
    });
  }

  if (connectivity.reachable) {
    liveWebFindings.push({
      id: 'conn_ok',
      category: 'LIVE WEB',
      name: 'HTTPS Live Reachability',
      status: 'PASS',
      impact: 10,
      description: `Target server reachable with HTTP ${connectivity.statusCode || 200} in ${connectivity.responseTimeMs || 0}ms.`
    });
    if (connectivity.domainChanged) {
      liveWebScore -= 20;
      liveWebFindings.push({
        id: 'redirect_domain_change',
        category: 'LIVE WEB',
        name: 'Redirect Domain Changed',
        status: 'WARNING',
        impact: -20,
        description: `URL redirects to a different host domain (${connectivity.finalDomain}).`
      });
    }
  } else if (connectivity.status === 'ERROR' || connectivity.status === 'TIMEOUT') {
    liveWebScore -= 20;
    liveWebFindings.push({
      id: 'conn_unreachable',
      category: 'LIVE WEB',
      name: 'Live Target Unreachable',
      status: 'WARNING',
      impact: -20,
      description: `Server connectivity failed or timed out: ${connectivity.reason || 'No response'}.`
    });
  }

  liveWebScore = Math.max(0, Math.min(100, liveWebScore));

  // Calculate Threat Intelligence Score (0 - 100)
  let threatIntelScore = 100;
  let threatDetected = false;
  const threatFindings = [];

  if (safeBrowsing.available && safeBrowsing.matched) {
    threatDetected = true;
    threatIntelScore = 0;
    threatFindings.push({
      id: 'gsb_threat',
      category: 'THREAT INTEL',
      name: 'Google Safe Browsing Threat',
      status: 'RISK',
      impact: -100,
      description: `Threat identified: [${safeBrowsing.threatTypes.join(', ')}] matched in Google Safe Browsing database.`
    });
  } else if (safeBrowsing.available && !safeBrowsing.matched) {
    threatFindings.push({
      id: 'gsb_clean',
      category: 'THREAT INTEL',
      name: 'Google Safe Browsing',
      status: 'PASS',
      impact: 10,
      description: 'No known threat match detected in Google Safe Browsing index.'
    });
  }

  if (virusTotal.available && virusTotal.malicious > 0) {
    threatDetected = true;
    threatIntelScore = 0;
    threatFindings.push({
      id: 'vt_malicious',
      category: 'THREAT INTEL',
      name: 'VirusTotal Malicious Detections',
      status: 'RISK',
      impact: -100,
      description: `${virusTotal.malicious} security vendor(s) flagged this URL as malicious on VirusTotal.`
    });
  } else if (virusTotal.available && virusTotal.status === 'SUCCESS') {
    threatFindings.push({
      id: 'vt_clean',
      category: 'THREAT INTEL',
      name: 'VirusTotal Reputation',
      status: 'PASS',
      impact: 10,
      description: `Clean reputation on VirusTotal (${virusTotal.harmless} harmless detections).`
    });
  }

  // Combine Scores via Weighted Aggregation
  let combinedScore;

  if (safeBrowsing.available || virusTotal.available) {
    // 50% Local + 20% Live Web + 30% Threat Intel
    combinedScore = 0.50 * localResult.score + 0.20 * liveWebScore + 0.30 * threatIntelScore;
  } else {
    // Threat Intel unavailable: 70% Local + 30% Live Web
    combinedScore = 0.70 * localResult.score + 0.30 * liveWebScore;
  }

  // THREAT INTELLIGENCE OVERRIDE
  if (threatDetected) {
    combinedScore = Math.min(combinedScore, 20); // Override final score to HIGH RISK (<20)
  }

  const finalScore = Math.max(0, Math.min(100, Math.round(combinedScore)));

  // Consolidate Data Sources Used
  const dataSourcesUsed = [
    { name: 'Local AITIE Analyzer', available: true, status: 'Active' },
    { name: 'DNS Domain Resolution', available: dns.status !== 'UNAVAILABLE', status: dns.resolved ? 'Resolved' : dns.status === 'UNAVAILABLE' ? 'Offline' : 'Failed' },
    { name: 'HTTP/HTTPS Connectivity', available: connectivity.status !== 'UNAVAILABLE', status: connectivity.reachable ? 'Reachable' : 'Unreachable' },
    { name: 'Google Safe Browsing', available: safeBrowsing.available, status: safeBrowsing.available ? (safeBrowsing.matched ? 'Threat Detected' : 'No Threat Match') : 'Not Configured' },
    { name: 'VirusTotal Intelligence', available: virusTotal.available, status: virusTotal.available ? `${virusTotal.malicious} Flagged` : 'Not Configured' }
  ];

  return {
    ...localResult,
    score: finalScore,
    localScore: localResult.score,
    liveWebScore,
    threatIntelScore,
    dns,
    connectivity,
    safeBrowsing,
    virusTotal,
    liveWebFindings,
    threatFindings,
    dataSourcesUsed,
    backendReachable
  };
}
