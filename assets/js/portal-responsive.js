/* Common device + viewport policy. See RESPONSIVE_GUIDE_KO.md.
 * Keep the operating site's vIsMobile semantics; tablets are a separate subset.
 * No redirects, viewport scaling, user-agent logging, or native API overrides.
 */
(() => {
  if (window.PortalResponsive) return;
  const nativeMatchMedia = window.matchMedia.bind(window);
  const suppliedUA = window.JsUtilNibp?._varUA;
  const ua = (typeof suppliedUA === 'string' ? suppliedUA : navigator.userAgent).toLowerCase();
  const touchPoints = navigator.maxTouchPoints || 0;
  const shortEdge = Math.min(screen.width, screen.height);
  const android = ua.includes('android');
  const samsungLinux = ua.includes('linux') && ua.includes('samsungbrowser');
  const macTouch = ua.includes('macintosh') && touchPoints > 0;
  const phone = ua.includes('iphone') || ua.includes('ipod');

  // Supplied operating-site logic, with the missing iphone/ipod || corrected.
  let vIsMobile = false;
  if (ua.includes('mobile')) vIsMobile = true;
  else if (android || samsungLinux) vIsMobile = true;
  else if (phone || macTouch) vIsMobile = true;
  if (!vIsMobile && location.pathname.substring(1, 7) === 'mobile') vIsMobile = true;

  // iPadOS may report Macintosh. Screen/touch hints avoid classifying a touch PC
  // or an iPhone requesting a desktop page as a tablet solely by viewport width.
  const vIsTablet = !phone && (
    ua.includes('ipad') ||
    (macTouch && shortEdge >= 600) ||
    ((android || samsungLinux) && touchPoints > 0 && shortEdge >= 600)
  );
  if (vIsTablet) vIsMobile = true;
  window.vIsMobile = vIsMobile;
  window.vIsTablet = vIsTablet;

  const device = vIsTablet ? 'tablet' : vIsMobile ? 'mobile' : 'viewport';
  // Very narrow tablet split windows retain the usable mobile presentation.
  const overrideMode = () => vIsTablet ? (nativeMatchMedia('(width < 600px)').matches ? 'mobile' : 'tablet') : vIsMobile ? 'mobile' : null;
  const getMode = () => overrideMode() || (nativeMatchMedia('(width < 760px)').matches ? 'mobile' : nativeMatchMedia('(width < 1024px)').matches ? 'tablet' : 'desktop');
  const shellStyles = new Set([
    'portal-mobile.css', 'portal-tablet.css', 'information-home-mobile.css',
    'information-home-tablet.css', 'information-home-banner.css', 'information-english.css'
  ]);
  const originalMedia = new WeakMap();
  const queries = new Map();
  let previousOverride = overrideMode();

  function mapQuery(query, mapMobileBoundary = true) {
    const mode = overrideMode();
    if (!mode) return query;
    return query.replace(/\((width\s*<|min-width\s*:)\s*(760|1024)px\)/g, (condition, operator, boundary) => {
      if (boundary === '760' && mode === 'tablet' && !mapMobileBoundary) return condition;
      const below = operator.startsWith('width');
      const matches = boundary === '1024' ? below : mode === 'mobile' ? below : !below;
      return matches ? '(min-width: 0px)' : '(width < 0px)';
    });
  }

  function syncStyles() {
    const visited = new Set();
    const walkRules = (rules, filename) => {
      for (const rule of rules) {
        if (rule.type === CSSRule.IMPORT_RULE) { walkSheet(rule.styleSheet); continue; }
        if (rule.type === CSSRule.MEDIA_RULE) {
          if (!originalMedia.has(rule)) originalMedia.set(rule, rule.media.mediaText);
          const next = mapQuery(originalMedia.get(rule), shellStyles.has(filename));
          if (rule.media.mediaText !== next) rule.media.mediaText = next;
        }
        if (rule.cssRules) walkRules(rule.cssRules, filename);
      }
    };
    const walkSheet = sheet => {
      if (!sheet || visited.has(sheet)) return;
      visited.add(sheet);
      try {
        const url = sheet.href ? new URL(sheet.href, location.href) : null;
        if (url && url.origin !== location.origin) return;
        // Only portal-owned styles. Leave third-party/user styles unchanged.
        if (!url || !url.pathname.includes('/assets/css/')) return;
        walkRules(sheet.cssRules, url.pathname.split('/').pop());
      } catch { /* A pending or cross-origin sheet must not block the page. */ }
    };
    for (const sheet of document.styleSheets) walkSheet(sheet);
  }

  function matchMedia(query) {
    if (device === 'viewport' || !/\((?:width\s*<|min-width\s*:)\s*(?:760|1024)px\)/.test(query)) return nativeMatchMedia(query);
    if (queries.has(query)) return queries.get(query).result;
    const result = new EventTarget();
    Object.defineProperties(result, {
      media: {value: query},
      matches: {get: () => nativeMatchMedia(mapQuery(query)).matches}
    });
    result.addListener = callback => result.addEventListener('change', callback);
    result.removeListener = callback => result.removeEventListener('change', callback);
    queries.set(query, {result, previous: result.matches});
    return result;
  }

  function syncMode() {
    document.documentElement.dataset.portalDevice = device;
    document.documentElement.dataset.portalMode = getMode();
    const mode = overrideMode();
    if (mode !== previousOverride) { previousOverride = mode; syncStyles(); }
    for (const entry of queries.values()) {
      const matches = entry.result.matches;
      if (matches === entry.previous) continue;
      entry.previous = matches;
      const event = new Event('change');
      Object.defineProperties(event, {matches: {value: matches}, media: {value: entry.result.media}});
      entry.result.dispatchEvent(event);
      if (typeof entry.result.onchange === 'function') entry.result.onchange(event);
    }
  }

  window.PortalResponsive = Object.freeze({device, get mode() { return getMode(); }, matchMedia});
  syncMode();
  if (device !== 'viewport') {
    // Map as each stylesheet becomes ready, before deferred menu owners run.
    document.addEventListener('load', event => {
      if (event.target instanceof HTMLLinkElement && event.target.relList.contains('stylesheet')) syncStyles();
    }, true);
    document.addEventListener('DOMContentLoaded', syncStyles, {once: true});
    window.addEventListener('load', syncStyles, {once: true});
    syncStyles();
  }
  window.addEventListener('resize', syncMode);
  window.addEventListener('pageshow', () => { syncMode(); if (device !== 'viewport') syncStyles(); });
})();
