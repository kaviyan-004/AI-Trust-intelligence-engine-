/**
 * AITIE — URL Trust Intelligence Engine (Module 2 Upgrade)
 * Evaluates transparent security, domain, structural, and phishing-risk features of a given URL.
 * Rule-Based Structural & Heuristic Analysis Prototype.
 */

/**
 * Validates whether the input string is a syntactically valid URL or domain
 */
export function validateURL(input) {
  if (!input || typeof input !== 'string') {
    return { isValid: false, errorMessage: 'Please enter a website URL.' };
  }

  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return { isValid: false, errorMessage: 'Please enter a website URL.' };
  }

  // Reject space-separated plain text like "hello world"
  if (/\s/.test(trimmed) && !trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return { isValid: false, errorMessage: 'Please enter a valid website URL (e.g. https://example.com).' };
  }

  let formatted = trimmed;
  if (!formatted.startsWith('http://') && !formatted.startsWith('https://') && !formatted.startsWith('ftp://')) {
    formatted = 'http://' + formatted;
  }

  try {
    const parsed = new URL(formatted);
    if (!parsed.hostname || !parsed.hostname.includes('.') && !/^\d{1,3}(\.\d{1,3}){3}$/.test(parsed.hostname) && parsed.hostname !== 'localhost') {
      return { isValid: false, errorMessage: 'Please enter a valid website URL with a domain or IP address.' };
    }
    return { isValid: true, formattedUrl: formatted, parsed };
  } catch (e) {
    return { isValid: false, errorMessage: 'Invalid URL syntax. Please enter a valid URL (e.g. https://www.microsoft.com).' };
  }
}

/**
 * Main URL Risk Analysis Function
 */
export function analyzeURL(inputUrl) {
  const validation = validateURL(inputUrl);

  if (!validation.isValid) {
    return {
      isValid: false,
      errorMessage: validation.errorMessage,
      rawInput: inputUrl,
      type: 'URL',
      score: 0,
      level: 'HIGH RISK',
      riskCategory: 'Invalid URL Syntax',
      findings: [],
      findingsByCategory: { SECURITY: [], DOMAIN: [], STRUCTURE: [], PHISHING: [] },
      positiveFactors: [],
      riskFactors: [validation.errorMessage],
      metrics: { length: inputUrl ? inputUrl.length : 0 }
    };
  }

  const parsed = validation.parsed;
  const fullUrl = parsed.href;
  const protocol = parsed.protocol; // "http:", "https:"
  const hostname = parsed.hostname.toLowerCase();
  const path = parsed.pathname;
  const search = parsed.search;
  const hash = parsed.hash;
  const port = parsed.port;

  // Extract domain and subdomain components
  const hostParts = hostname.split('.');
  const isIpAddress = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname);
  
  let tld = '';
  let mainDomain = hostname;
  let subdomains = [];

  if (!isIpAddress && hostParts.length >= 2) {
    tld = '.' + hostParts[hostParts.length - 1];
    mainDomain = hostParts[hostParts.length - 2] + tld;
    subdomains = hostParts.slice(0, hostParts.length - 2);
  }

  const findings = [];
  const positiveFactors = [];
  const riskFactors = [];
  const scoreDeductions = [];

  let baseScore = 100;

  // -------------------------------------------------------------
  // A. SECURITY FEATURES
  // -------------------------------------------------------------
  const isHttps = protocol === 'https:';
  if (isHttps) {
    positiveFactors.push('HTTPS encrypted connection enabled');
    findings.push({
      id: 'sec_https',
      category: 'SECURITY',
      name: 'HTTPS Transport Security',
      status: 'PASS',
      severity: 'LOW',
      impact: 10,
      isPositive: true,
      description: 'Uses HTTPS protocol providing SSL/TLS transport layer encryption.'
    });
  } else {
    baseScore -= 30;
    scoreDeductions.push({ factor: 'HTTP Unencrypted Protocol', deduction: -30 });
    riskFactors.push('Unencrypted HTTP connection detected');
    findings.push({
      id: 'sec_http',
      category: 'SECURITY',
      name: 'HTTP Connection (Unencrypted)',
      status: 'RISK',
      severity: 'HIGH',
      impact: -30,
      isPositive: false,
      description: 'Uses unencrypted HTTP protocol, leaving communication open to interception and spoofing.'
    });
  }

  // Explicit Non-Standard Port Check
  if (port && port !== '80' && port !== '443') {
    baseScore -= 15;
    scoreDeductions.push({ factor: `Explicit Non-Standard Port (:${port})`, deduction: -15 });
    riskFactors.push(`Explicit non-standard port detected (:${port})`);
    findings.push({
      id: 'sec_port',
      category: 'SECURITY',
      name: 'Non-Standard Network Port',
      status: 'WARNING',
      severity: 'MEDIUM',
      impact: -15,
      isPositive: false,
      description: `URL explicitly specifies port :${port}, commonly used in unauthorized administrative hosts.`
    });
  } else {
    findings.push({
      id: 'sec_port_ok',
      category: 'SECURITY',
      name: 'Standard Network Port',
      status: 'PASS',
      severity: 'LOW',
      impact: 5,
      isPositive: true,
      description: 'Uses standard default Web port (80/443).'
    });
  }

  // -------------------------------------------------------------
  // B. DOMAIN FEATURES
  // -------------------------------------------------------------
  if (isIpAddress) {
    baseScore -= 35;
    scoreDeductions.push({ factor: 'Raw IP Address Host', deduction: -35 });
    riskFactors.push(`Direct IP address host used (${hostname})`);
    findings.push({
      id: 'dom_ip',
      category: 'DOMAIN',
      name: 'Direct IP Address Host',
      status: 'RISK',
      severity: 'HIGH',
      impact: -35,
      isPositive: false,
      description: `Domain relies on raw numerical IP address (${hostname}) instead of a registered domain name.`
    });
  } else {
    positiveFactors.push('Standard domain name used (No IP address detected)');
    findings.push({
      id: 'dom_name_ok',
      category: 'DOMAIN',
      name: 'Registered Domain Host',
      status: 'PASS',
      severity: 'LOW',
      impact: 5,
      isPositive: true,
      description: 'Host relies on a registered DNS domain name.'
    });
  }

  // High-Risk TLD Check
  const highRiskTLDs = ['.xyz', '.top', '.tk', '.ml', '.cc', '.cf', '.gq', '.work', '.zip', '.club', '.online', '.site', '.biz', '.info'];
  if (tld && highRiskTLDs.includes(tld)) {
    baseScore -= 20;
    scoreDeductions.push({ factor: `High-Risk TLD Extension (${tld})`, deduction: -20 });
    riskFactors.push(`High-risk Top-Level Domain extension (${tld})`);
    findings.push({
      id: 'dom_tld_risk',
      category: 'DOMAIN',
      name: `High-Risk TLD (${tld})`,
      status: 'WARNING',
      severity: 'MEDIUM',
      impact: -20,
      isPositive: false,
      description: `Domain extension '${tld}' is associated with higher rates of disposable phishing lures.`
    });
  } else if (!isIpAddress) {
    positiveFactors.push('Standard Top-Level Domain extension');
  }

  // Subdomain & Dot Obfuscation
  const dotCount = (hostname.match(/\./g) || []).length;
  if (dotCount > 3) {
    baseScore -= 15;
    scoreDeductions.push({ factor: `Excessive Subdomain Dots (${dotCount} dots)`, deduction: -15 });
    riskFactors.push(`Excessive subdomain dots (${dotCount} dots found)`);
    findings.push({
      id: 'dom_dots',
      category: 'DOMAIN',
      name: 'Excessive Subdomain Obfuscation',
      status: 'WARNING',
      severity: 'MEDIUM',
      impact: -15,
      isPositive: false,
      description: `Hostname contains ${dotCount} dots, indicating complex multi-level subdomain masking.`
    });
  }

  // Multi-Hyphen Structure
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount >= 2) {
    baseScore -= 12;
    scoreDeductions.push({ factor: `Multi-Hyphen Domain (${hyphenCount} hyphens)`, deduction: -12 });
    riskFactors.push(`Multiple hyphens in domain name (${hyphenCount} hyphens)`);
    findings.push({
      id: 'dom_hyphens',
      category: 'DOMAIN',
      name: 'Multi-Hyphen Domain Pattern',
      status: 'WARNING',
      severity: 'MEDIUM',
      impact: -12,
      isPositive: false,
      description: 'Domain contains multiple hyphens, a common brand spoofing technique.'
    });
  }

  // Digit Count in Domain
  const domainDigits = (hostname.match(/\d/g) || []).length;
  if (domainDigits > 3 && !isIpAddress) {
    baseScore -= 10;
    scoreDeductions.push({ factor: `Excessive Digits in Domain (${domainDigits} digits)`, deduction: -10 });
    riskFactors.push(`High digit density in domain name (${domainDigits} numbers)`);
    findings.push({
      id: 'dom_digits',
      category: 'DOMAIN',
      name: 'High Digit Density in Host',
      status: 'WARNING',
      severity: 'LOW',
      impact: -10,
      isPositive: false,
      description: `Domain contains ${domainDigits} digits, characteristic of auto-generated domain algorithms.`
    });
  }

  // -------------------------------------------------------------
  // C. URL STRUCTURE FEATURES
  // -------------------------------------------------------------
  const urlLen = fullUrl.length;
  if (urlLen > 80) {
    baseScore -= 15;
    scoreDeductions.push({ factor: `Excessive URL Length (${urlLen} characters)`, deduction: -15 });
    riskFactors.push(`Excessive URL length (${urlLen} characters)`);
    findings.push({
      id: 'struct_length',
      category: 'URL STRUCTURE',
      name: `Excessive URL Length (${urlLen} chars)`,
      status: 'WARNING',
      severity: 'MEDIUM',
      impact: -15,
      isPositive: false,
      description: 'Long URL length is frequently used to obfuscate real target domains in browser address bars.'
    });
  } else {
    positiveFactors.push('Normal URL length structure');
    findings.push({
      id: 'struct_length_ok',
      category: 'URL STRUCTURE',
      name: 'Concise URL Length',
      status: 'PASS',
      severity: 'LOW',
      impact: 5,
      isPositive: true,
      description: `URL length is within normal concise bounds (${urlLen} characters).`
    });
  }

  // Symbol '@' Credential Insertion
  if (fullUrl.includes('@')) {
    baseScore -= 30;
    scoreDeductions.push({ factor: 'Embedded Credentials "@" Symbol', deduction: -30 });
    riskFactors.push('Contains "@" symbol (URL user-info credential spoofing)');
    findings.push({
      id: 'struct_at_symbol',
      category: 'URL STRUCTURE',
      name: 'Embedded Credentials "@" Symbol',
      status: 'RISK',
      severity: 'HIGH',
      impact: -30,
      isPositive: false,
      description: 'The "@" character instructs browsers to ignore preceding text, redirecting to the authority following the symbol.'
    });
  }

  // Encoded Character Obfuscation (%20, %2F)
  const encodedMatches = (fullUrl.match(/%[0-9a-fA-F]{2}/g) || []).length;
  if (encodedMatches >= 3) {
    baseScore -= 10;
    scoreDeductions.push({ factor: `URL-Encoded Obfuscation (${encodedMatches} tokens)`, deduction: -10 });
    riskFactors.push(`High hex percent-encoding (${encodedMatches} encoded tokens)`);
    findings.push({
      id: 'struct_encoding',
      category: 'URL STRUCTURE',
      name: 'Hex Percent-Encoding Obfuscation',
      status: 'WARNING',
      severity: 'LOW',
      impact: -10,
      isPositive: false,
      description: `Contains ${encodedMatches} hex-encoded tokens used to disguise path characters.`
    });
  }

  // -------------------------------------------------------------
  // D. PHISHING KEYWORDS & LURE TERMS
  // -------------------------------------------------------------
  const lureKeywords = [
    'login', 'verify', 'verification', 'account', 'secure', 'security', 
    'update', 'signin', 'password', 'bank', 'payment', 'wallet', 'paypal', 
    'credential', 'confirm', 'claim', 'reward', 'free', 'win', 'crypto'
  ];
  const foundKeywords = lureKeywords.filter(kw => fullUrl.toLowerCase().includes(kw));

  if (foundKeywords.length > 0) {
    const penalty = Math.min(foundKeywords.length * 15, 35);
    baseScore -= penalty;
    scoreDeductions.push({ factor: `Suspicious Lure Keywords (${foundKeywords.join(', ')})`, deduction: -penalty });
    riskFactors.push(`Suspicious authentication/financial keywords: "${foundKeywords.join(', ')}"`);
    findings.push({
      id: 'phish_keywords',
      category: 'PHISHING INDICATORS',
      name: `Phishing Keyword Lures (${foundKeywords.length})`,
      status: 'RISK',
      severity: 'HIGH',
      impact: -penalty,
      isPositive: false,
      description: `URL contains targeted authentication lure terms: [${foundKeywords.join(', ')}] often used in credential harvesting.`
    });
  } else {
    positiveFactors.push('No suspicious phishing/authentication keywords found');
    findings.push({
      id: 'phish_keywords_clean',
      category: 'PHISHING INDICATORS',
      name: 'No Sensitive Lure Keywords',
      status: 'PASS',
      severity: 'LOW',
      impact: 5,
      isPositive: true,
      description: 'URL lacks common credential harvesting lure terms.'
    });
  }

  // Final Clamped Score (0 - 100)
  const finalScore = Math.max(0, Math.min(100, Math.round(baseScore)));

  // Categorized Findings Grouping
  const findingsByCategory = {
    SECURITY: findings.filter(f => f.category === 'SECURITY'),
    DOMAIN: findings.filter(f => f.category === 'DOMAIN'),
    STRUCTURE: findings.filter(f => f.category === 'URL STRUCTURE'),
    PHISHING: findings.filter(f => f.category === 'PHISHING INDICATORS')
  };

  return {
    isValid: true,
    rawInput: inputUrl,
    type: 'URL',
    score: finalScore,
    findings,
    findingsByCategory,
    positiveFactors,
    riskFactors,
    scoreDeductions,
    parsedDetails: {
      protocol: protocol.replace(':', '').toUpperCase(),
      hostname,
      domain: mainDomain,
      subdomain: subdomains.join('.') || 'None',
      tld: tld || 'N/A',
      path: path || '/',
      search: search || 'None',
      hash: hash || 'None',
      port: port || (isHttps ? '443 (Default)' : '80 (Default)'),
      domainLength: mainDomain.length,
      urlLength: urlLen,
      pathLength: path.length,
      dotCount,
      hyphenCount,
      digitCount: domainDigits,
      isIpAddress,
      isHttps,
      foundKeywords
    }
  };
}
