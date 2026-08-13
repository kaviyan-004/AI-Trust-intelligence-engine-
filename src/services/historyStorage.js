/**
 * Analysis History Local Storage Manager
 * Preserves past digital trust assessments and populates realistic demo seed data.
 */

const STORAGE_KEY = 'aitie_analysis_history';

const INITIAL_DEMO_RECORDS = [
  {
    id: 'demo-1',
    input: 'https://www.microsoft.com',
    type: 'URL',
    score: 94,
    level: 'HIGHLY TRUSTED',
    riskCategory: 'Very Low Risk',
    timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    displayTime: '10 mins ago',
    findingsCount: 4,
    positiveCount: 4,
    riskCount: 0,
    summary: 'HTTPS enabled, standard domain structure, no suspicious keywords.'
  },
  {
    id: 'demo-2',
    input: 'http://secure-login-example.xyz/verify',
    type: 'URL',
    score: 27,
    level: 'HIGH RISK',
    riskCategory: 'Critical Risk',
    timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    displayTime: '25 mins ago',
    findingsCount: 5,
    positiveCount: 1,
    riskCount: 4,
    summary: 'Unencrypted HTTP, high-risk TLD (.xyz), sensitive keywords "login", "verify".'
  },
  {
    id: 'demo-3',
    input: 'QR → https://example.com',
    type: 'QR Code',
    score: 82,
    level: 'TRUSTED',
    riskCategory: 'Low Risk',
    timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    displayTime: '1 hour ago',
    findingsCount: 3,
    positiveCount: 3,
    riskCount: 0,
    summary: 'Decoded QR destination URL: https://example.com with clean HTTPS security.'
  },
  {
    id: 'demo-4',
    input: 'Congratulations! You have won ₹50,000. Click immediately...',
    type: 'Text / News',
    score: 18,
    level: 'HIGH RISK',
    riskCategory: 'Critical Risk',
    timestamp: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
    displayTime: '2 hours ago',
    findingsCount: 4,
    positiveCount: 0,
    riskCount: 4,
    summary: 'Urgency pressure terms, unsolicited financial claim, aggressive CTA lure.'
  }
];

export function getHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DEMO_RECORDS));
      return INITIAL_DEMO_RECORDS;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse history from localStorage', e);
    return INITIAL_DEMO_RECORDS;
  }
}

export function saveHistoryItem(item) {
  try {
    const history = getHistory();
    const newItem = {
      id: 'item-' + Date.now(),
      input: item.rawInput || item.input,
      type: item.type || 'URL',
      score: item.score,
      level: item.level || item.trustLevel,
      riskCategory: item.riskCategory || 'Assessed Risk',
      timestamp: new Date().toISOString(),
      displayTime: 'Just now',
      findingsCount: (item.findings || []).length,
      positiveCount: (item.positiveFactors || []).length,
      riskCount: (item.riskFactors || []).length,
      summary: item.summaryText || (item.riskFactors && item.riskFactors.length > 0 ? item.riskFactors[0] : 'Analyzed digital content.'),
      fullData: item
    };

    const updated = [newItem, ...history];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated.slice(0, 50))); // Keep last 50 items
    return updated;
  } catch (e) {
    console.error('Failed to save item to localStorage', e);
    return getHistory();
  }
}

export function clearHistory() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DEMO_RECORDS));
  return INITIAL_DEMO_RECORDS;
}

export function getDashboardStats() {
  const history = getHistory();
  const total = history.length;
  const highlyTrusted = history.filter(h => h.level === 'HIGHLY TRUSTED').length;
  const trusted = history.filter(h => h.level === 'TRUSTED').length;
  const suspicious = history.filter(h => h.level === 'SUSPICIOUS').length;
  const highRisk = history.filter(h => h.level === 'HIGH RISK').length;

  return {
    total,
    highlyTrusted,
    trusted,
    suspicious,
    highRisk,
    history
  };
}
