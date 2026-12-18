(() => {
  const body = document.body;
  if (!body?.classList.contains('information-page')) return;

  const gnbKey = body.dataset.infoGnb || 'decision';
  const lnbKey = body.dataset.infoLnb || '';
  const currentPage = body.dataset.infoPage || location.pathname.split('/').pop();

  const gnbItems = [
    ['decision', '연명의료결정제도'],
    ['advance', '사전연명의료의향서'],
    ['plan', '연명의료계획서'],
    ['withhold', '연명의료 유보/중단'],
    ['community', '소통공간'],
    ['agency', '기관소개'],
  ];

  const lnbMenus = {
    decision: {
      title: '연명의료결정제도',
      links: [
        ['information-system-overview.html', '배경 및 목적'],
        ['information-system-terms.html', '주요용어'],
        ['information-system-key-content.html', '주요내용'],
        ['information-system-governance.html', '관리체계'],
        ['information-system-legal-resources.html', '법령정보자료실'],
        ['information-record-access-apply.html', '기록열람신청'],
      ],
    },
    advance: {
      title: '사전연명의료의향서',
      links: [
        ['information-advance-directive-overview.html', '사전연명의료의향서란'],
        ['information-advance-directive-institutions.html', '작성 가능 기관'],
        ['information-advance-directive-precautions.html', '작성 시 유의사항'],
        ['information-advance-directive-access-use.html', '조회·열람 및 활용'],
        ['information-advance-directive-video.html', '동영상으로 보는 사전연명의료의향서'],
      ],
    },
    plan: {
      title: '연명의료계획서',
      links: [
        ['information-treatment-plan-overview.html', '연명의료계획서란'],
        ['information-treatment-plan-institutions.html', '작성 가능 기관'],
        ['information-treatment-plan-institutions-02.html', '작성 대상'],
        ['information-treatment-plan-precautions.html', '작성 시 유의사항'],
        ['information-treatment-plan-access-use.html', '조회·열람 및 활용'],
        ['information-treatment-plan-video.html', '동영상으로 보는 연명의료계획서'],
      ],
    },
    withhold: {
      title: '연명의료 유보/중단',
      links: [
        ['information-withhold-withdraw-requirements.html', '요건'],
        ['information-withhold-withdraw-confirmation.html', '환자 또는 환자가족 결정 확인방법'],
        ['information-withhold-withdraw-confirmation-02.html', '절차도'],
      ],
    },
    community: {
      title: '소통공간',
      links: [
        ['information-notice.html', '공지사항'],
        ['information-qna.html', 'Q&A'],
        ['information-faq.html', 'FAQ'],
        ['information-promotion.html', '홍보콘텐츠'],
        ['information-media-trends.html', '언론동향'],
        ['information-newsletter.html', '뉴스레터'],
        ['information-monthly-statistics.html', '월별통계'],
        ['information-video-library.html', '영상자료실'],
        ['information-resources.html', '자료실'],
      ],
    },
    agency: {
      title: '기관소개',
      links: [
        ['information-agency-greeting.html', '인사말'],
        ['https://nibp.kr/', '국가생명윤리정책원'],
        ['information-agency-greeting-02.html', '찾아오시는길'],
      ],
    },
  };

  // Figma 437:887: one menu source for the GNB, LNB and sitemap.
  // Terms and sitemap are standalone utility pages, not agency navigation items.
  window.informationMenuItems = gnbItems.map(([key, title]) => ({
    key,
    title,
    links: lnbMenus[key].links.map(([href, label]) => [label, href]),
  }));

  const headerHost = document.querySelector('[data-info-header]');
  if (headerHost) {
    const navItems = gnbItems.map(([key, label]) => {
      const active = key === gnbKey;
      return `<li><button${active ? ' class="is-active" aria-current="page"' : ''} type="button" data-gnb-key="${key}"><span>${label}</span><img src="assets/images/common/gnb-chevron-down.svg" width="20" height="20" alt=""></button></li>`;
    }).join('');

    headerHost.innerHTML = `
      <a class="skip-link" href="#main-content">본문 바로가기</a>
      <header class="info-header">
        <div class="official-bar"><div class="info-container"><span class="official-icon" aria-hidden="true"><img src="assets/images/information/flag.svg" alt=""></span><span>이 누리집은 대한민국 공식 전자정부 누리집입니다.</span></div></div>
        <div class="portal-switch"><div class="info-container"><a class="is-active" href="information-portal.html" aria-current="page">정보포털</a><a href="education-portal.html">교육포털</a></div></div>
        <div class="header-main"><div class="info-container">
          <div class="utility"><button type="button"><span>이용자별 맞춤정보</span><img src="assets/images/admin/select/arrow-small.svg" alt=""></button><i></i><button type="button"><span>글씨크기</span><img src="assets/images/admin/select/arrow-small.svg" alt=""></button><i></i><button type="button"><img class="utility-globe" src="assets/images/information/globe.svg" alt=""><span>Language</span><img src="assets/images/admin/select/arrow-small.svg" alt=""></button></div>
          <div class="brand-line"><a class="info-brand" href="information-portal.html"><img src="assets/images/information/brand.svg" width="190" height="43" alt="국가생명윤리정책원 국립연명의료관리기관"></a><form class="header-search" action="information-search.html" role="search"><label class="sr-only" for="info-header-keyword">검색어</label><input id="info-header-keyword" name="q" placeholder="검색어를 입력하세요."><button type="submit" aria-label="검색"><img src="assets/images/information/search.svg" width="20" height="20" alt=""></button></form><button class="all-menu" type="button" aria-controls="info-primary-nav" aria-expanded="false"><img src="assets/images/information/menu.svg" width="20" height="20" alt=""><span>전체메뉴</span></button></div>
        </div></div>
        <nav id="info-primary-nav" class="info-nav" aria-label="주요 메뉴"><ul class="info-container">${navItems}</ul></nav>
      </header>`;
  }

  const lnbHost = document.querySelector('aside[data-info-lnb]');
  const lnb = lnbMenus[lnbKey];
  if (lnbHost && lnb) {
    const links = lnb.links.map(([href, label]) => {
      const active = href && (currentPage === href || currentPage === href.replace('.html', ''));
      const icon = lnbKey === 'agency' && href === 'https://nibp.kr/'
        ? 'assets/images/information/agency/lnb-external-link.svg'
        : 'assets/images/common/lnb-chevron-right.svg';
      const arrow = `<img src="${icon}" width="20" height="20" alt="">`;
      const destination = href ? ` href="${href}"` : ' role="link" aria-disabled="true"';
      return `<a${active ? ' class="is-active" aria-current="page"' : ''}${destination}><span class="info-lnb__label"><span class="info-lnb__text">${label}</span><span class="info-lnb__sizer info-lnb__sizer--regular" aria-hidden="true">${label}</span><span class="info-lnb__sizer info-lnb__sizer--bold" aria-hidden="true">${label}</span></span><span class="info-lnb__arrow" aria-hidden="true">${arrow}</span></a>`;
    }).join('');
    lnbHost.innerHTML = `<h2>${lnb.title}</h2><nav aria-label="${lnb.title} 메뉴">${links}</nav>`;
  }

  document.querySelectorAll('[data-info-sitemap-group]').forEach((section) => {
    const menu = window.informationMenuItems.find(item => item.key === section.dataset.infoSitemapGroup);
    if (!menu) return;
    const title = section.dataset.infoSitemapTitle || menu.title;
    section.innerHTML = `<h2>${title}</h2><ul>${menu.links.map(([label, href]) => `<li><a${href ? ` href="${href}"` : ' role="link" aria-disabled="true"'}>${label}</a></li>`).join('')}</ul>`;
  });

  // Footer rendering is shared with the education portal in portal-footer.js.

  if (!window.__krdsTextDropdownInitialized && !document.querySelector('script[data-krds-text-dropdown]')) {
    const dropdownScript = document.createElement('script');
    dropdownScript.src = 'assets/js/krds-text-dropdown.js?v=20260916-english1';
    dropdownScript.dataset.krdsTextDropdown = '';
    document.head.appendChild(dropdownScript);
  }
})();
