import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import dns from 'dns';
import http from 'http';
import https from 'https';
import { URL } from 'url';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// -------------------------------------------------------------
// SSRF PROTECTION HELPERS
// -------------------------------------------------------------
function isPrivateOrBlockedIP(ip) {
  if (!ip) return true;
  // IPv4 Loopback & Private Subnets
  if (ip === '127.0.0.1' || ip === '0.0.0.0' || ip === 'localhost') return true;
  if (ip.startsWith('10.')) return true;
  if (ip.startsWith('192.168.')) return true;
  if (ip.startsWith('169.254.')) return true;
  if (/^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(ip)) return true;
  // IPv6 Loopback & Link-local
  if (ip === '::1' || ip.startsWith('fe80:') || ip.startsWith('fd')) return true;
  return false;
}

function validateTargetURLForSSRF(urlString) {
  try {
    const parsed = new URL(urlString);
    const protocol = parsed.protocol.toLowerCase();
    
    // Block dangerous protocols
    if (protocol !== 'http:' && protocol !== 'https:') {
      return { safe: false, reason: `Blocked protocol '${protocol}'. Only HTTP/HTTPS allowed.` };
    }

    const hostname = parsed.hostname.toLowerCase();
    if (isPrivateOrBlockedIP(hostname)) {
      return { safe: false, reason: `Blocked target host '${hostname}' (Private/Internal Network target).` };
    }

    return { safe: true, parsed };
  } catch (e) {
    return { safe: false, reason: 'Invalid URL syntax for SSRF evaluation.' };
  }
}

// -------------------------------------------------------------
// LIVE CHECK 1 — DNS RESOLUTION
// -------------------------------------------------------------
async function performDNSLookup(hostname) {
  const startTime = Date.now();
  try {
    const addresses = await dns.promises.resolve4(hostname);
    const duration = Date.now() - startTime;

    // Check resolved IPs for SSRF
    const hasPrivateIp = addresses.some(ip => isPrivateOrBlockedIP(ip));
    if (hasPrivateIp) {
      return {
        status: 'BLOCKED',
        resolved: false,
        reason: 'Resolved IP is in a private/internal network subnet.',
        aRecords: addresses,
        responseTimeMs: duration
      };
    }

    let aaaaRecords = [];
    try {
      aaaaRecords = await dns.promises.resolve6(hostname);
    } catch (e) {
      // IPv6 resolution optional
    }

    return {
      status: 'SUCCESS',
      resolved: true,
      aRecords: addresses,
      aaaaRecords,
      primaryIp: addresses[0] || null,
      responseTimeMs: duration
    };
  } catch (err) {
    return {
      status: 'FAILED',
      resolved: false,
      reason: err.message || 'DNS resolution failed',
      aRecords: [],
      responseTimeMs: Date.now() - startTime
    };
  }
}

// -------------------------------------------------------------
// LIVE CHECK 2 — HTTP / HTTPS CONNECTIVITY & REDIRECT TRACING
// -------------------------------------------------------------
async function performConnectivityCheck(initialUrlStr) {
  return new Promise((resolve) => {
    let currentUrl = initialUrlStr;
    let redirectsCount = 0;
    const maxRedirects = 5;
    const redirectChain = [initialUrlStr];
    const startTime = Date.now();

    function fetchStep(targetUrl) {
      const ssrfCheck = validateTargetURLForSSRF(targetUrl);
      if (!ssrfCheck.safe) {
        return resolve({
          status: 'BLOCKED',
          reachable: false,
          reason: ssrfCheck.reason,
          redirectCount: redirectsCount,
          redirectChain,
          responseTimeMs: Date.now() - startTime
        });
      }

      const parsed = ssrfCheck.parsed;
      const transport = parsed.protocol === 'https:' ? https : http;

      const req = transport.get(targetUrl, { timeout: 8000 }, (res) => {
        const statusCode = res.statusCode;

        // Trace redirects (301, 302, 307, 308)
        if (statusCode >= 300 && statusCode < 400 && res.headers.location) {
          redirectsCount++;
          if (redirectsCount > maxRedirects) {
            res.resume();
            return resolve({
              status: 'EXCEEDED_REDIRECTS',
              reachable: true,
              statusCode,
              redirectCount: redirectsCount,
              redirectChain,
              finalUrl: targetUrl,
              finalDomain: parsed.hostname,
              responseTimeMs: Date.now() - startTime
            });
          }

          let nextLocation = res.headers.location;
          if (!nextLocation.startsWith('http://') && !nextLocation.startsWith('https://')) {
            nextLocation = new URL(nextLocation, targetUrl).href;
          }

          redirectChain.push(nextLocation);
          res.resume();
          return fetchStep(nextLocation);
        }

        // Reachable response
        res.resume();
        const duration = Date.now() - startTime;
        const initialHost = new URL(initialUrlStr).hostname.toLowerCase();
        const finalHost = parsed.hostname.toLowerCase();
        const domainChanged = initialHost !== finalHost;

        resolve({
          status: 'SUCCESS',
          reachable: true,
          statusCode,
          isHttps: parsed.protocol === 'https:',
          redirectCount: redirectsCount,
          redirectChain,
          finalUrl: targetUrl,
          finalDomain: finalHost,
          domainChanged,
          responseTimeMs: duration
        });
      });

      req.on('error', (err) => {
        resolve({
          status: 'ERROR',
          reachable: false,
          reason: err.message || 'Connection failed',
          redirectCount: redirectsCount,
          redirectChain,
          responseTimeMs: Date.now() - startTime
        });
      });

      req.on('timeout', () => {
        req.destroy();
        resolve({
          status: 'TIMEOUT',
          reachable: false,
          reason: 'Request timed out (8s limit reached)',
          redirectCount: redirectsCount,
          redirectChain,
          responseTimeMs: 8000
        });
      });
    }

    fetchStep(initialUrlStr);
  });
}

// -------------------------------------------------------------
// LIVE CHECK 3 — GOOGLE SAFE BROWSING API
// -------------------------------------------------------------
async function checkGoogleSafeBrowsing(urlStr) {
  const apiKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    return {
      available: false,
      status: 'NOT_CONFIGURED',
      message: 'Threat Intelligence API not configured',
      matched: false,
      threatTypes: [],
      source: 'Google Safe Browsing'
    };
  }

  try {
    const endpoint = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`;
    const payload = {
      client: { clientId: 'AITIE-Engine', clientVersion: '1.0.0' },
      threatInfo: {
        threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
        platformTypes: ['ANY_PLATFORM'],
        threatEntryTypes: ['URL'],
        threatEntries: [{ url: urlStr }]
      }
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      return {
        available: false,
        status: 'API_ERROR',
        message: `Google Safe Browsing API Error (${response.status})`,
        matched: false,
        threatTypes: [],
        source: 'Google Safe Browsing'
      };
    }

    const data = await response.json();
    const matches = data.matches || [];
    const matched = matches.length > 0;
    const threatTypes = matches.map(m => m.threatType);

    return {
      available: true,
      status: matched ? 'THREAT_DETECTED' : 'NO_MATCH',
      matched,
      threatTypes,
      source: 'Google Safe Browsing'
    };
  } catch (err) {
    return {
      available: false,
      status: 'ERROR',
      message: err.message || 'Failed to connect to Google Safe Browsing',
      matched: false,
      threatTypes: [],
      source: 'Google Safe Browsing'
    };
  }
}

// -------------------------------------------------------------
// LIVE CHECK 4 — VIRUSTOTAL API v3
// -------------------------------------------------------------
async function checkVirusTotal(urlStr) {
  const apiKey = process.env.VIRUSTOTAL_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    return {
      available: false,
      status: 'NOT_CONFIGURED',
      message: 'Threat Intelligence API not configured',
      malicious: 0,
      suspicious: 0,
      harmless: 0,
      undetected: 0,
      source: 'VirusTotal'
    };
  }

  try {
    // Generate VirusTotal URL identifier (base64 without padding)
    const urlId = Buffer.from(urlStr).toString('base64').replace(/=/g, '');
    const endpoint = `https://www.virustotal.com/api/v3/urls/${urlId}`;

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: { 'x-apikey': apiKey }
    });

    if (response.status === 404) {
      return {
        available: true,
        status: 'UNSCANNED',
        message: 'URL not yet indexed in VirusTotal database',
        malicious: 0,
        suspicious: 0,
        harmless: 0,
        undetected: 0,
        source: 'VirusTotal'
      };
    }

    if (!response.ok) {
      return {
        available: false,
        status: response.status === 429 ? 'RATE_LIMITED' : 'API_ERROR',
        message: response.status === 429 ? 'VirusTotal API rate limit exceeded' : `VirusTotal API error (${response.status})`,
        malicious: 0,
        suspicious: 0,
        harmless: 0,
        undetected: 0,
        source: 'VirusTotal'
      };
    }

    const data = await response.json();
    const stats = data.data?.attributes?.last_analysis_stats || {};

    return {
      available: true,
      status: 'SUCCESS',
      malicious: stats.malicious || 0,
      suspicious: stats.suspicious || 0,
      harmless: stats.harmless || 0,
      undetected: stats.undetected || 0,
      reputation: data.data?.attributes?.reputation || 0,
      lastAnalysisDate: data.data?.attributes?.last_analysis_date
        ? new Date(data.data.attributes.last_analysis_date * 1000).toISOString()
        : null,
      source: 'VirusTotal'
    };
  } catch (err) {
    return {
      available: false,
      status: 'ERROR',
      message: err.message || 'Failed to connect to VirusTotal',
      malicious: 0,
      suspicious: 0,
      harmless: 0,
      undetected: 0,
      source: 'VirusTotal'
    };
  }
}

// -------------------------------------------------------------
// MAIN API ENDPOINT — /api/analyze-url
// -------------------------------------------------------------
app.post('/api/analyze-url', async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL parameter is required.' });
  }

  // SSRF Protection Check
  const ssrfCheck = validateTargetURLForSSRF(url);
  if (!ssrfCheck.safe) {
    return res.status(400).json({ error: ssrfCheck.reason });
  }

  const hostname = ssrfCheck.parsed.hostname;

  // Execute Live Checks in Parallel
  const [dnsResult, connectivityResult, safeBrowsingResult, virusTotalResult] = await Promise.all([
    performDNSLookup(hostname),
    performConnectivityCheck(url),
    checkGoogleSafeBrowsing(url),
    checkVirusTotal(url)
  ]);

  res.json({
    url,
    timestamp: new Date().toISOString(),
    dns: dnsResult,
    connectivity: connectivityResult,
    safeBrowsing: safeBrowsingResult,
    virusTotal: virusTotalResult
  });
});

app.listen(PORT, () => {
  console.log(`[AITIE Backend] Security Intelligence Server running on port ${PORT}`);
});
