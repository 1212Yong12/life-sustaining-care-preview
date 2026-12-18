/* Shared mobile/tablet menu for every education page, using existing GNB routes. */
(() => {
  const init = () => {
    const trigger = document.querySelector('.all-menu-button');
    const source = window.educationGnbMenuItems;
    if (!trigger || !source?.length || document.getElementById('edu-mobile-menu')) return;
    const mobile = (window.PortalResponsive || window).matchMedia('(width < 1024px)');
    const tablet = (window.PortalResponsive || window).matchMedia('(min-width: 760px) and (width < 1024px)');
    // Keep unconfigured service destinations local; never invent a service URL.
    const quickLinks = document.querySelector('.education-home .quick-links__items');
    if (quickLinks) {
      const phone = (window.PortalResponsive || window).matchMedia('(width < 760px)');
      const variants = [...quickLinks.querySelectorAll('[data-mobile-label]')].map(link => ({
        link, label: link.lastElementChild, image: link.querySelector('img'),
        desktopLabel: link.lastElementChild.textContent, desktopHref: link.getAttribute('href'),
        desktopIcon: link.querySelector('img').getAttribute('src'),
      }));
      const status = document.createElement('p');
      status.className = 'edu-home-mobile-only edu-home-link-status';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      status.hidden = true;
      quickLinks.parentElement.append(status);
      const updateQuickLinks = () => {
        variants.forEach(({link,label,image,desktopLabel,desktopHref,desktopIcon}) => {
          label.textContent = phone.matches ? link.dataset.mobileLabel : desktopLabel;
          link.setAttribute('href', phone.matches ? link.dataset.mobileHref : desktopHref);
          image.src = phone.matches ? link.dataset.mobileIcon : desktopIcon;
        });
        status.hidden = true;
      };
      updateQuickLinks();
      phone.addEventListener('change', updateQuickLinks);
      quickLinks.addEventListener('click', event => {
        const link = event.target.closest('a[href="#"]');
        if (!(window.PortalResponsive || window).matchMedia('(width < 760px)').matches || !link) return;
        event.preventDefault();
        status.textContent = link.textContent.trim() + ' 연결은 준비 중입니다.';
        status.hidden = false;
      });
    }
    const originalControls = trigger.getAttribute('aria-controls');
    const originalPopup = trigger.getAttribute('aria-haspopup');
    const dialog = document.createElement('dialog');
    dialog.id = 'edu-mobile-menu';
    dialog.className = 'edu-mobile-menu';
    dialog.setAttribute('aria-labelledby', 'edu-mobile-menu-title');
    dialog.innerHTML = `
      <div class="edu-mobile-menu__header">
        <h2 class="sr-only" id="edu-mobile-menu-title">교육포털 전체메뉴</h2>
        <div class="edu-mobile-menu__utility">
          <div class="edu-mobile-menu__tools">
            <button type="button" data-edu-settings aria-expanded="false" aria-controls="edu-mobile-menu-settings"><img src="assets/images/common/all-menu-view-mode.svg" width="20" height="20" alt="">글씨크기</button>
            <i aria-hidden="true"></i><a href="education-signup-agreement.html">회원가입</a>
            <i aria-hidden="true"></i><a href="education-find-id.html">아이디/PW찾기</a>
          </div>
          <button class="edu-mobile-menu__close" type="button" aria-label="전체메뉴 닫기"><img src="assets/images/common/all-menu-mobile-close.svg" width="24" height="24" alt=""></button>
        </div>
        <a class="edu-mobile-menu__login" href="education-login.html"><img src="assets/images/common/education-login.svg" width="24" height="24" alt="">로그인을 해주세요</a>
        <form class="edu-mobile-menu__search" role="search" aria-label="전체메뉴 검색">
          <div class="edu-mobile-menu__search-box"><label class="sr-only" for="edu-mobile-menu-keyword">메뉴명</label><input id="edu-mobile-menu-keyword" type="search" placeholder="메뉴명을 입력해주세요" autocomplete="off" aria-controls="edu-mobile-menu-results"><button type="submit" aria-label="메뉴 검색"><img src="assets/images/information/search.svg" width="20" height="20" alt=""></button></div>
        </form>
        <p class="sr-only" data-edu-search-status role="status" aria-live="polite"></p>
        <div class="edu-mobile-menu__settings" id="edu-mobile-menu-settings" role="group" aria-label="메뉴 글자 크기" hidden>
          <button type="button" data-edu-scale="1" aria-pressed="true">기본</button>
          <button type="button" data-edu-scale="1.1" aria-pressed="false">크게</button>
          <button type="button" data-edu-scale="1.2" aria-pressed="false">매우 크게</button>
        </div>
        <p class="edu-mobile-menu__message" role="status" aria-live="polite" hidden></p>
      </div>
      <div class="edu-mobile-menu__body">
        <nav class="edu-mobile-menu__rail" aria-label="전체메뉴 분류"></nav>
        <div class="edu-mobile-menu__groups" id="edu-mobile-menu-results"></div>
      </div>`;
    document.body.append(dialog);
    const rail = dialog.querySelector('.edu-mobile-menu__rail');
    const groups = dialog.querySelector('.edu-mobile-menu__groups');
    const closeButton = dialog.querySelector('.edu-mobile-menu__close');
    const settingsButton = dialog.querySelector('[data-edu-settings]');
    const settings = dialog.querySelector('.edu-mobile-menu__settings');
    const scaleButtons = [...settings.querySelectorAll('button')];
    const message = dialog.querySelector('.edu-mobile-menu__message');
    const search = dialog.querySelector('#edu-mobile-menu-keyword');
    const searchForm = dialog.querySelector('.edu-mobile-menu__search');
    const searchStatus = dialog.querySelector('[data-edu-search-status]');
    const railLabels = ['관리기관\n소개', '등록기관\n교육과정', '의료기관\n교육과정', '이러닝', '나의 강의실', '교육지원센터'];
    const displayLabel = label => ({'의료기관 교육 과정': '의료기관 교육과정', '나의강의실': '나의 강의실', '찾아오시는 길': '오시는 길', '교육 일정': '교육일정', '교육 수강 현황': '교육수강 현황', '수강 이력 조회': '수강이력 조회', '개인정보 확인': '개인정보 확인'}[label] || label);
    const entries = source.map((item, index) => {
      const section = document.createElement('section');
      section.className = 'edu-mobile-menu__group';
      const heading = document.createElement('h3');
      heading.id = 'edu-mobile-group-' + index;
      heading.textContent = displayLabel(item.title);
      section.setAttribute('aria-labelledby', heading.id);
      const list = document.createElement('ul');
      const links = item.links.map(link => [...link]);
      links.forEach(([label, href]) => {
        const row = document.createElement('li');
        const link = document.createElement('a');
        link.textContent = displayLabel(label);
        if (href) {
          link.href = href;
          const currentPath = location.pathname.replace(/\.html$/, '').replace(/\/$/, '');
          if (new URL(href, location.href).pathname.replace(/\.html$/, '') === currentPath) link.setAttribute('aria-current', 'page');
        }
        else {
          link.setAttribute('role', 'link');
          link.setAttribute('aria-disabled', 'true');
          link.tabIndex = 0;
          link.title = label + ' 화면 준비 중';
          link.dataset.eduUnavailable = label;
        }
        row.append(link);
        list.append(row);
      });
      section.append(heading, list);
      groups.append(section);
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = railLabels[index] || item.title;
      button.setAttribute('aria-controls', heading.id);
      rail.append(button);
      const rows = [...list.children].map(row => ({row, link: row.querySelector('a')}));
      return {section, heading, button, index, rows};
    });
    const empty = document.createElement('p');
    empty.className = 'edu-mobile-menu__empty';
    empty.textContent = '검색 결과가 없습니다.';
    empty.hidden = true;
    groups.append(empty);
    let lockedOverflow = '';
    let targetIndex = null;
    const setCurrent = index => entries.forEach(entry => {
      if (entry.index === index) entry.button.setAttribute('aria-current', 'true');
      else entry.button.removeAttribute('aria-current');
    });
    const closeSettings = (restore = false) => {
      settings.hidden = true;
      settingsButton.setAttribute('aria-expanded', 'false');
      if (restore) settingsButton.focus();
    };
    const navigate = index => {
      const entry = entries[index];
      if (!entry || entry.section.hidden || !dialog.open) return;
      targetIndex = index;
      setCurrent(index);
      groups.scrollTo({top: groups.scrollTop + entry.section.getBoundingClientRect().top - groups.getBoundingClientRect().top, behavior: 'auto'});
      const itemRect = entry.button.getBoundingClientRect(), railRect = rail.getBoundingClientRect();
      if (itemRect.top < railRect.top) rail.scrollTop += itemRect.top - railRect.top;
      else if (itemRect.bottom > railRect.bottom) rail.scrollTop += itemRect.bottom - railRect.bottom;
    };
    const normalize = text => text.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g, '');
    const filter = () => {
      const query = tablet.matches ? normalize(search.value) : '';
      let count = 0;
      entries.forEach(entry => {
        let matched = 0;
        entry.rows.forEach(({row, link}) => {
          const show = !query || normalize(link.textContent).includes(query) || normalize(entry.heading.textContent).includes(query);
          row.hidden = !show;
          if (show) matched++;
        });
        entry.section.hidden = matched === 0;
        entry.button.disabled = matched === 0;
        count += matched;
      });
      empty.hidden = count > 0;
      searchStatus.textContent = query ? `검색 결과 ${count}개` : '';
      targetIndex = null;
      setCurrent(entries.find(entry => !entry.section.hidden)?.index ?? -1);
      groups.scrollTop = 0;
    };
    search.addEventListener('input', event => { if (!event.isComposing) filter(); });
    search.addEventListener('compositionend', filter);
    searchForm.addEventListener('submit', event => {
      event.preventDefault(); filter();
      entries.flatMap(entry => entry.rows).find(({row, link}) => !row.hidden && link.hasAttribute('href'))?.link.focus();
    });
    entries.forEach(({button, index}) => {
      button.addEventListener('click', () => navigate(index));
      button.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        let next;
        const enabled = entries.filter(entry => !entry.button.disabled);
        const current = enabled.findIndex(entry => entry.index === index);
        if (!enabled.length) return;
        if (event.key === 'ArrowDown') next = (current + 1) % enabled.length;
        else if (event.key === 'ArrowUp') next = (current + enabled.length - 1) % enabled.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = enabled.length - 1;
        else return;
        event.preventDefault(); enabled[next].button.focus(); navigate(enabled[next].index);
      });
    });
    const syncPosition = () => {
      if (!dialog.open || targetIndex !== null) return;
      const top = groups.getBoundingClientRect().top;
      let current = entries.find(entry => !entry.section.hidden);
      entries.forEach(entry => { if (!entry.section.hidden && entry.section.getBoundingClientRect().top <= top + 24) current = entry; });
      if (current) setCurrent(current.index);
    };
    groups.addEventListener('scroll', syncPosition, {passive: true});
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(type => groups.addEventListener(type, () => { targetIndex = null; }, {passive: true}));
    const open = () => {
      if (dialog.open || !mobile.matches) return;
      if (typeof dialog.showModal !== 'function') { window.location.href = 'education-sitemap.html'; return; }
      lockedOverflow = document.body.style.overflow;
      dialog.showModal();
      document.body.style.overflow = 'hidden';
      trigger.setAttribute('aria-expanded', 'true');
      message.hidden = true; message.textContent = '';
      closeSettings();
      search.value = ''; filter();
      groups.scrollTop = 0; rail.scrollTop = 0;
      const current = entries.findIndex(entry => entry.section.querySelector('[aria-current="page"]'));
      navigate(current >= 0 ? current : 0); closeButton.focus({preventScroll: true});
    };
    const close = () => { if (dialog.open) dialog.close(); };
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      document.body.style.overflow = lockedOverflow;
      trigger.setAttribute('aria-expanded', 'false');
      closeSettings();
      message.hidden = true;
      trigger.focus({preventScroll: true});
    });
    closeButton.addEventListener('click', close);
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
    // Compact dialog owns mobile/tablet clicks; desktop remains a separate modal.
    trigger.addEventListener('click', event => {
      if (!mobile.matches) return;
      event.preventDefault(); event.stopImmediatePropagation(); open();
    }, true);
    dialog.addEventListener('click', event => {
      // Do not let the existing outside-GNB handler reset the mobile trigger state.
      event.stopPropagation();
      if (!settings.contains(event.target) && !settingsButton.contains(event.target)) closeSettings();
      const unavailable = event.target.closest('[data-edu-unavailable]');
      if (unavailable) {
        event.preventDefault(); message.hidden = false;
        message.textContent = unavailable.dataset.eduUnavailable + ' 화면은 연결 준비 중입니다.';
      }
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !settings.hidden) {
        event.preventDefault(); event.stopImmediatePropagation(); closeSettings(true); return;
      }
      const unavailable = event.target.closest('[data-edu-unavailable][role="link"]');
      if (unavailable && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); unavailable.click(); return; }
      if (event.key !== 'Tab') return;
      const focusable = [...dialog.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex="0"]')].filter(el => el.getClientRects().length > 0);
      const first = focusable[0], last = focusable.at(-1);
      if (event.shiftKey && (document.activeElement === first || !focusable.includes(document.activeElement))) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !focusable.includes(document.activeElement))) { event.preventDefault(); first?.focus(); }
    });
    settingsButton.addEventListener('click', () => {
      const willOpen = settings.hidden;
      settings.hidden = !willOpen;
      settingsButton.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) scaleButtons.find(button => button.getAttribute('aria-pressed') === 'true')?.focus();
    });
    scaleButtons.forEach(button => button.addEventListener('click', () => {
      dialog.style.setProperty('--edu-menu-scale', button.dataset.eduScale);
      scaleButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      closeSettings(true);
    }));
    const updateMode = () => {
      if (!mobile.matches) close();
      search.disabled = !tablet.matches;
      searchForm.querySelector('button').disabled = !tablet.matches;
      if (!tablet.matches) { search.value = ''; filter(); }
      if (mobile.matches) {
        trigger.setAttribute('aria-controls', dialog.id);
        trigger.setAttribute('aria-haspopup', 'dialog');
      } else {
        if (document.getElementById('edu-all-menu-dialog')) trigger.setAttribute('aria-controls', 'edu-all-menu-dialog');
        else if (originalControls) trigger.setAttribute('aria-controls', originalControls);
        else trigger.removeAttribute('aria-controls');
        if (document.getElementById('edu-all-menu-dialog')) trigger.setAttribute('aria-haspopup', 'dialog');
        else if (originalPopup) trigger.setAttribute('aria-haspopup', originalPopup);
        else trigger.removeAttribute('aria-haspopup');
      }
      if (dialog.open) trigger.setAttribute('aria-expanded', 'true');
    };
    mobile.addEventListener('change', updateMode);
    tablet.addEventListener('change', updateMode);
    // Registered after the existing GNB resize handler, which resets its own expanded state.
    window.addEventListener('resize', updateMode);
    window.addEventListener('pagehide', close);
    updateMode(); setCurrent(0);
    if (window.location.hash === '#mobile-menu' && mobile.matches) open();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
  else init();
})();
