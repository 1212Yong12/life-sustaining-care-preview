/* 정보포털·교육포털 공통 푸터 — 사용자 제공 footer__pc.svg, 2026-09-17 */
(() => {
  const portal = document.currentScript?.dataset.portal === 'information' ? 'information' : 'education';
  const imageRoot = 'assets/images/common/';
  const partners = ['국가생명윤리정책원', '호스피스완화의료', '연명의료 정보처리시스템', '보건복지부', '국가생명윤리정책원', '대법원 전자'];
  const routes = {
    information: { terms: 'information-terms.html', sitemap: 'information-sitemap.html' },
    education: { terms: 'education-terms.html', sitemap: 'education-sitemap.html' },
  };
  function render(kind) {
    const links = routes[kind];
    // 제공되지 않은 외부 URL은 임의로 만들거나 다른 페이지로 연결하지 않는다.
    return `<footer class="portal-footer" aria-label="사이트 하단 정보">
      <nav class="portal-footer__partners" aria-label="관련 기관">
        <div class="portal-footer__container portal-footer__partner-row">
          <div class="portal-footer__controls" role="group" aria-label="관련 기관 목록 이동">
            <button type="button" data-partner-prev aria-label="이전 기관"><img src="${imageRoot}footer-partner-previous.svg" width="16" height="16" alt=""></button>
            <button type="button" data-partner-next aria-label="다음 기관"><img src="${imageRoot}footer-partner-next.svg" width="16" height="16" alt=""></button>
            <button type="button" data-partner-pause aria-label="관련 기관 자동 이동 일시정지" aria-pressed="false"><img src="${imageRoot}footer-partner-pause.svg" width="16" height="16" alt=""></button>
          </div>
          <div class="portal-footer__partner-viewport"><div class="portal-footer__partner-list">${partners.map(label => `<a role="link" aria-disabled="true" title="관련 기관 링크 준비 중">${label}</a>`).join('')}</div></div>
        </div>
      </nav>
      <div class="portal-footer__surface">
        <div class="portal-footer__container portal-footer__content">
          <img class="portal-footer__logo" src="${imageRoot}footer-institution-brand.svg" width="190" height="43" alt="국가생명윤리정책원 국립연명의료관리기관">
          <div class="portal-footer__middle">
            <div class="portal-footer__information">
              <address>(04933) 서울특별시 광진구 능동로 400 보건복지행정타운 별관 2층 국립연명의료관리기관</address>
              <p class="portal-footer__phone"><span>대표전화</span><a href="tel:18550075">1855-0075</a><span class="portal-footer__hours">(유료, 평일 09시-18시)</span></p>
            </div>
            <div class="portal-footer__certifications" aria-label="인증마크">
              <img src="${imageRoot}footer-accessibility-pc.svg" width="123" height="80" alt="과학기술정보통신부 웹 접근성 품질마크">
              <img src="${imageRoot}footer-eprivacy-pc.svg" width="80" height="80" alt="ePRIVACY PLUS">
            </div>
          </div>
          <div class="portal-footer__bottom">
            <nav aria-label="하단 정책 메뉴"><a href="${links.terms}">이용약관</a><a class="portal-footer__privacy" role="link" aria-disabled="true" title="개인정보처리방침 링크 준비 중">개인정보처리방침</a><a href="${links.sitemap}">사이트맵</a></nav>
            <p>© Copyright © KoNIBP. All Rights Reserved.</p>
          </div>
        </div>
      </div>
    </footer>`;
  }
  function mount() {
    let host = document.querySelector('[data-info-footer], [data-portal-footer]');
    if (!host) {
      host = document.createElement('div');
      host.dataset.portalFooter = portal;
      document.body.appendChild(host);
    }
    if (host.dataset.footerInitialized) return;
    host.innerHTML = render(portal);
    if (!document.querySelector('.home-mobile-identifier, .edu-home-identifier')) {
      host.insertAdjacentHTML('beforeend', `<div class="portal-mobile-identifier">
        <span class="portal-mobile-identifier__logo" role="img" aria-label="KRDS 대한민국 정부 디자인 시스템"><img class="portal-mobile-identifier__symbol" src="${imageRoot}krds-identifier-symbol.svg" alt=""><img class="portal-mobile-identifier__wordmark" src="${imageRoot}krds-identifier-wordmark.svg" alt=""><img class="portal-mobile-identifier__caption" src="${imageRoot}krds-identifier-caption.svg" alt=""></span>
        <p>이 누리집은 정부 상징체계가 적용되어 있습니다.</p>
      </div>`);
    }
    host.dataset.footerInitialized = 'true';
    const list = host.querySelector('.portal-footer__partner-list');
    const viewport = host.querySelector('.portal-footer__partner-viewport');
    const row = host.querySelector('.portal-footer__partner-row');
    const pause = host.querySelector('[data-partner-pause]');
    let paused = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    let hovered = false;
    let focused = false;
    pause.setAttribute('aria-pressed', String(paused));
    function move(forward) {
      if (forward) list.appendChild(list.firstElementChild);
      else list.insertBefore(list.lastElementChild, list.firstElementChild);
    }
    host.querySelector('[data-partner-prev]').addEventListener('click', () => move(false));
    host.querySelector('[data-partner-next]').addEventListener('click', () => move(true));
    pause.addEventListener('click', () => {
      paused = !paused;
      pause.setAttribute('aria-pressed', String(paused));
    });
    row.addEventListener('mouseenter', () => { hovered = true; });
    row.addEventListener('mouseleave', () => { hovered = false; });
    row.addEventListener('focusin', () => { focused = true; });
    row.addEventListener('focusout', event => { focused = row.contains(event.relatedTarget); });
    const timer = window.setInterval(() => {
      if (!paused && !hovered && !focused && !document.hidden && list.scrollWidth > viewport.clientWidth) move(true);
    }, 5000);
    window.addEventListener('pagehide', () => window.clearInterval(timer), { once: true });
  }
  window.PortalFooter = { render, mount };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
