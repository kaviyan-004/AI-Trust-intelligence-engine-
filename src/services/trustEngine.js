/**
 * Unified Digital Trust Score Engine & Explainability Layer
 * Formats trust categories, security recommendations, and feature impact attributions.
 */

export function evaluateTrustScore(score) {
  const rounded = Math.max(0, Math.min(100, Math.round(score)));

  if (rounded >= 90) {
    return {
      score: rounded,
      level: 'HIGHLY TRUSTED',
      badgeColor: 'emerald',
      hexColor: '#16A34A',
      bgGlow: 'cyber-glow-emerald',
      riskCategory: 'Very Low Risk',
      analysisStatus: 'Analysis Status: Complete',
      summaryText: 'This digital asset exhibits verified trust indicators and low-risk characteristics.',
      verdictTitle: 'LOW PHISHING RISK',
      verdictDescription: 'Structural analysis indicates standard legitimate website features with no suspicious flags.',
      recommendedAction: 'Standard browsing precautions apply. No immediate risk characteristics detected.'
    };
  } else if (rounded >= 70) {
    return {
      score: rounded,
      level: 'TRUSTED',
      badgeColor: 'green',
      hexColor: '#22C55E',
      bgGlow: 'cyber-glow-cyan',
      riskCategory: 'Low Risk',
      analysisStatus: 'Analysis Status: Complete',
      summaryText: 'This digital asset appears legitimate with minimal risk indicators detected.',
      verdictTitle: 'ACCEPTABLE PHISHING RISK',
      verdictDescription: 'Minor structural anomalies detected, but core security indicators pass standard checks.',
      recommendedAction: 'Verify the browser address bar matches your intended domain before entering credentials.'
    };
  } else if (rounded >= 40) {
    return {
      score: rounded,
      level: 'SUSPICIOUS',
      badgeColor: 'amber',
      hexColor: '#D97706',
      bgGlow: 'cyber-glow-amber',
      riskCategory: 'Moderate Risk',
      analysisStatus: 'Analysis Status: Complete',
      summaryText: 'Multiple suspicious structural patterns detected. Exercise caution before proceeding.',
      verdictTitle: 'MODERATE PHISHING RISK',
      verdictDescription: 'URL exhibits structural anomalies or lure keywords commonly observed in social engineering.',
      recommendedAction: 'Further verification recommended. Avoid submitting credentials or sensitive data unless independently verified.'
    };
  } else {
    return {
      score: rounded,
      level: 'HIGH RISK',
      badgeColor: 'rose',
      hexColor: '#DC2626',
      bgGlow: 'cyber-glow-rose',
      riskCategory: 'Critical Risk',
      analysisStatus: 'Analysis Status: Complete',
      summaryText: 'Critical risk flags identified. High probability of phishing, malware, or social engineering.',
      verdictTitle: 'HIGH PHISHING RISK',
      verdictDescription: 'This URL contains multiple characteristics strongly associated with phishing or suspicious website structures.',
      recommendedAction: 'Do not enter passwords, financial information, or sensitive personal data unless the website is independently verified.'
    };
  }
}

/**
 * Builds human-readable Explainability Layer with feature impact charts
 */
export function buildExplainabilityLayer(analysisResult) {
  const evaluation = evaluateTrustScore(analysisResult.score);
  const findings = analysisResult.findings || [];

  // Transform findings into feature weight chart items
  const featureContributions = findings.map((item) => ({
    name: item.name || item.title,
    category: item.category || 'GENERAL',
    impact: item.impact || item.weight || 0,
    status: item.status || item.type, // 'PASS', 'WARNING', 'RISK'
    description: item.description,
    absImpact: Math.abs(item.impact || item.weight || 0),
    isPositive: item.isPositive !== undefined ? item.isPositive : (item.impact > 0)
  }));

  // Sort by impact magnitude
  featureContributions.sort((a, b) => b.absImpact - a.absImpact);

  return {
    score: evaluation.score,
    level: evaluation.level,
    evaluation,
    featureContributions,
    positiveFactors: analysisResult.positiveFactors || [],
    riskFactors: analysisResult.riskFactors || [],
    disclaimer: 'Prototype Explainability Layer — Future implementation can integrate SHAP/LIME for model-level feature attributions.'
  };
}
