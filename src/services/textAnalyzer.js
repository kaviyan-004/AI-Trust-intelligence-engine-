/**
 * Prototype NLP Content Analysis Engine
 * Analyzes text/email/messages for transparent psychological manipulation and phishing indicators.
 */

export function analyzeText(textInput) {
  const text = textInput.trim();

  if (!text) {
    return {
      rawInput: textInput,
      type: 'Text / News',
      score: 50,
      findings: [],
      positiveFactors: [],
      riskFactors: ['Empty input text provided'],
      metrics: { wordCount: 0, charCount: 0, urgencyCount: 0, financialCount: 0 }
    };
  }

  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const charCount = text.length;

  const findings = [];
  const positiveFactors = [];
  const riskFactors = [];

  let baseScore = 95; // Start with clean score baseline

  // 1. Urgency Language Detection
  const urgencyTerms = ['immediately', 'urgent', 'action required', '24 hours', 'suspended', 'expired', 'hurry', 'act now', 'block', 'terminate', 'risk of closure'];
  const foundUrgency = urgencyTerms.filter(term => text.toLowerCase().includes(term));

  if (foundUrgency.length > 0) {
    const penalty = Math.min(foundUrgency.length * 15, 30);
    baseScore -= penalty;
    riskFactors.push(`High urgency language detected: "${foundUrgency.join(', ')}"`);
    findings.push({
      id: 'urgency_detected',
      type: 'RED',
      title: `High Urgency Language (${foundUrgency.length})`,
      weight: -penalty,
      description: `Contains psychological pressure terms [${foundUrgency.join(', ')}] designed to prompt hasty user decisions.`
    });
  } else {
    positiveFactors.push('No artificial urgency or pressure language detected');
    findings.push({
      id: 'urgency_clean',
      type: 'GREEN',
      title: 'Neutral Pressure Tone',
      weight: 5,
      description: 'Text maintains a calm tone free of artificial panic triggers.'
    });
  }

  // 2. Financial & Reward Claims
  const rewardTerms = ['won', 'prize', 'lottery', 'cash', 'bonus', 'free money', 'reward', '₹', '$', 'bitcoin', 'crypto giveaway', 'jackpot', 'deposit bonus', 'gift card'];
  const foundRewards = rewardTerms.filter(term => text.toLowerCase().includes(term));

  if (foundRewards.length > 0) {
    const penalty = Math.min(foundRewards.length * 18, 35);
    baseScore -= penalty;
    riskFactors.push(`Unsolicited financial/reward claim: "${foundRewards.join(', ')}"`);
    findings.push({
      id: 'reward_claim',
      type: 'RED',
      title: `Financial/Reward Lure Terms (${foundRewards.length})`,
      weight: -penalty,
      description: `Contains financial incentive lures [${foundRewards.join(', ')}] typical of social engineering scams.`
    });
  } else {
    positiveFactors.push('No unsolicited financial or lottery reward claims');
  }

  // 3. Suspicious Call-to-Action (CTA)
  const ctaTerms = ['click immediately', 'click here', 'verify now', 'login here', 'update details', 'claim reward', 'open link', 'confirm password'];
  const foundCTA = ctaTerms.filter(term => text.toLowerCase().includes(term));

  if (foundCTA.length > 0) {
    baseScore -= 20;
    riskFactors.push(`Direct aggressive call-to-action: "${foundCTA.join(', ')}"`);
    findings.push({
      id: 'call_to_action',
      type: 'RED',
      title: 'Direct Call-to-Action Lure',
      weight: -20,
      description: `Direct action command [${foundCTA.join(', ')}] instructing immediate external verification.`
    });
  }

  // 4. Excessive Capitalization Intensity
  const capsWords = words.filter(w => w.length > 2 && w === w.toUpperCase() && /^[A-Z]+$/.test(w));
  const capsRatio = wordCount > 0 ? capsWords.length / wordCount : 0;

  if (capsWords.length >= 3 || capsRatio > 0.2) {
    baseScore -= 12;
    riskFactors.push(`Excessive ALL-CAPS text (${capsWords.length} words capitalized)`);
    findings.push({
      id: 'excessive_caps',
      type: 'AMBER',
      title: 'Excessive Capitalization Intensity',
      weight: -12,
      description: `${capsWords.length} uppercase words detected. Excessive capitalization is used in lure messages for emotional impact.`
    });
  } else {
    positiveFactors.push('Standard sentence casing and typography');
  }

  // 5. Common Phishing Lure Phrases
  const phishingPhrases = ['congratulations', 'you have won', 'account suspended', 'unauthorized access', 'security alert', 'bank alert', 'verify identity'];
  const foundPhrases = phishingPhrases.filter(p => text.toLowerCase().includes(p));

  if (foundPhrases.length > 0) {
    baseScore -= 15;
    riskFactors.push(`Phishing lure phrase match: "${foundPhrases.join(', ')}"`);
    findings.push({
      id: 'phishing_phrase_match',
      type: 'AMBER',
      title: 'Social Engineering Pattern Match',
      weight: -15,
      description: `Phrase match for classic social engineering templates [${foundPhrases.join(', ')}].`
    });
  }

  // 6. Embedded URLs inside text
  const urlRegex = /(https?:\/\/[^\s]+)/gi;
  const embeddedUrls = text.match(urlRegex) || [];
  if (embeddedUrls.length > 0) {
    baseScore -= 10;
    riskFactors.push(`Embedded link detected: (${embeddedUrls.length} link found)`);
    findings.push({
      id: 'embedded_url',
      type: 'AMBER',
      title: 'Embedded URL Hyperlinks',
      weight: -10,
      description: `Contains ${embeddedUrls.length} explicit hyperlinked web addresses requiring secondary verification.`
    });
  } else {
    positiveFactors.push('No suspicious embedded external hyperlinks');
  }

  const finalScore = Math.max(0, Math.min(100, Math.round(baseScore)));

  return {
    rawInput: textInput.substring(0, 100) + (textInput.length > 100 ? '...' : ''),
    fullText: textInput,
    type: 'Text / News',
    score: finalScore,
    findings,
    positiveFactors,
    riskFactors,
    metrics: {
      wordCount,
      charCount,
      urgencyCount: foundUrgency.length,
      financialCount: foundRewards.length,
      ctaCount: foundCTA.length
    }
  };
}
