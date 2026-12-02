// Provider-neutral Screen Vision, Command Router & Structured Reasoning Validator.
// Never bypasses CloudAIGateway eligibility. Never fabricates AI explanations.
// Treats all screen OCR text and provider outputs as untrusted data.

const VALID_REGION_TYPES = new Set([
  'text',
  'heading',
  'error',
  'warning',
  'button_candidate',
  'input_candidate',
  'navigation_candidate',
  'selected_region',
  'important_region',
  'user_requested_region',
  'unknown',
]);

export function validateNormalizedBbox(b) {
  if (!b || typeof b !== 'object') return { ok: false, error: 'missing bbox' };
  const { x, y, w, h } = b;
  if (![x, y, w, h].every((n) => typeof n === 'number' && Number.isFinite(n))) {
    return { ok: false, error: 'non-finite bbox values' };
  }
  if (w <= 0 || h <= 0 || x < 0 || y < 0 || x + w > 1.005 || y + h > 1.005) {
    return { ok: false, error: 'bbox out of bounds or zero-area' };
  }
  if (w * h > 0.9) {
    return { ok: false, error: 'rejected accidental full-screen bbox (>90% area)' };
  }
  return { ok: true, bbox: { x, y, w, h } };
}

export function validateHighlightTarget(raw, expectedCaptureId, knownRegionIds = new Set()) {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'invalid target object' };
  if (raw.capture_id !== expectedCaptureId) {
    return { ok: false, error: 'stale capture_id' };
  }
  const bboxRes = validateNormalizedBbox(raw.normalized_bbox);
  if (!bboxRes.ok) return bboxRes;

  const sourceIds = Array.isArray(raw.source_region_ids)
    ? raw.source_region_ids.filter((id) => typeof id === 'string' && (knownRegionIds.size === 0 || knownRegionIds.has(id)))
    : [];
  if (knownRegionIds.size > 0 && sourceIds.length === 0) {
    return { ok: false, error: 'unverifiable source_region_ids' };
  }

  const conf = typeof raw.confidence === 'number' && Number.isFinite(raw.confidence)
    ? Math.max(0, Math.min(1, raw.confidence))
    : 0;

  return {
    ok: true,
    target: {
      target_id: String(raw.target_id || `tgt-${Date.now()}`).slice(0, 64),
      label: String(raw.label || 'Region').slice(0, 80),
      description: String(raw.description || '').slice(0, 400),
      reason: String(raw.reason || '').slice(0, 240),
      region_type: VALID_REGION_TYPES.has(raw.region_type) ? raw.region_type : 'unknown',
      source_region_ids: sourceIds,
      capture_id: expectedCaptureId,
      normalized_bbox: bboxRes.bbox,
      confidence: conf,
      evidence: String(raw.evidence || '').slice(0, 500),
      uncertainty: String(raw.uncertainty || '').slice(0, 240),
      recommended_visual_action: 'highlight',
    },
  };
}

export function routeScreenCommand(query) {
  const q = String(query || '').trim();
  const low = q.toLowerCase();
  if (!q) return { intent: 'explain', requiresVision: true, query: '' };
  if (/^(clear|dismiss|hide)\b/.test(low) || low.includes('clear highlight')) {
    return { intent: 'clear', requiresVision: false, query: q };
  }
  if (/^(refresh|recapture|reload)\b/.test(low)) {
    return { intent: 'refresh', requiresVision: false, query: q };
  }
  if (/^(stop|cancel|abort)\b/.test(low)) {
    return { intent: 'stop', requiresVision: false, query: q };
  }
  if (low.includes('error') || low.includes('warning') || low.includes('fail')) {
    return { intent: 'highlight_error', requiresVision: false, query: q };
  }
  const findMatch = low.match(/^(?:find|locate|search|highlight)\s+(?:the\s+)?(?:text\s+)?(?:that\s+mentions\s+)?(.+)$/);
  if (findMatch && findMatch[1]) {
    return { intent: 'find', requiresVision: false, query: findMatch[1].trim() };
  }
  if (low.includes('compare')) {
    return { intent: 'compare', requiresVision: true, query: q };
  }
  if (low.includes('where is') || low.includes('button') || low.includes('setting') || low.includes('guide')) {
    return { intent: 'guide', requiresVision: true, query: q };
  }
  if (low.includes('summarize') || low.includes('summary')) {
    return { intent: 'summarize', requiresVision: true, query: q };
  }
  return { intent: 'explain', requiresVision: true, query: q };
}

export function analyzeScreenWithOcrFallback({ captureId, regions = [], query = '', providerState = 'provider_not_configured' }) {
  const route = routeScreenCommand(query);
  const safeRegions = Array.isArray(regions) ? regions : [];
  const knownIds = new Set(safeRegions.map((r) => r.region_id));

  let matched = [];
  if (route.intent === 'find') {
    const needle = route.query.toLowerCase();
    matched = safeRegions.filter((r) => String(r.text || '').toLowerCase().includes(needle));
  } else if (route.intent === 'highlight_error') {
    matched = safeRegions.filter((r) => r.region_type === 'error' || r.region_type === 'warning');
  } else if (route.intent === 'summarize' || route.intent === 'explain' || route.intent === 'guide') {
    // Grounded OCR candidates only (headings, errors, warnings, top lines)
    const priority = safeRegions.filter((r) => r.region_type === 'error' || r.region_type === 'warning' || r.region_type === 'heading');
    matched = (priority.length ? priority : safeRegions).slice(0, 6);
  }

  const targets = [];
  for (let i = 0; i < matched.length && targets.length < 10; i++) {
    const r = matched[i];
    const validated = validateHighlightTarget(
      {
        target_id: `ocr-hl-${i + 1}`,
        label: `#${i + 1} ${r.region_type || 'text'}`,
        description: r.text,
        reason: route.intent === 'find' ? `Matched OCR query "${route.query}"` : `OCR ${r.region_type || 'text'} region`,
        region_type: r.region_type || 'text',
        source_region_ids: [r.region_id],
        capture_id: captureId,
        normalized_bbox: r.normalized_bbox,
        confidence: typeof r.confidence === 'number' ? Math.min(1, Math.max(0, r.confidence / 100)) : 0,
        evidence: r.text,
        uncertainty: 'OCR-grounded evidence only; semantic vision provider is not configured.',
      },
      captureId,
      knownIds,
    );
    if (validated.ok) targets.push(validated.target);
  }

  const textCount = safeRegions.length;
  const honesty = providerState === 'enabled'
    ? 'Authorized vision provider active.'
    : 'Semantic vision reasoning unavailable (provider_not_configured; Gemini disabled by policy). Showing genuine OCR-grounded results only.';

  return {
    ok: true,
    untrusted_screen_content: true,
    intent: route.intent,
    capture_id: captureId,
    semantic_vision_available: false,
    provider_status: providerState,
    ocr_region_count: textCount,
    explanation: textCount === 0
      ? `No recognizable text detected by Tesseract OCR. ${honesty}`
      : `Detected ${textCount} OCR region(s) (${targets.length} highlighted). ${honesty}`,
    targets,
  };
}
