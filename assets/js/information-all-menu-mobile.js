/* Mobile/tablet enhancement of the shared native dialog. No duplicate menu source. */
(() => {
  const init = () => {
    const dialog = document.querySelector('#info-all-menu-dialog, [data-en-compact-menu]');
    if (!dialog || dialog.dataset.mobileMenuReady === 'true') return;
    const english = dialog.hasAttribute('data-en-compact-menu');
    const groups = dialog.querySelector('.info-all-menu-dialog__groups, [data-en-menu-groups]');
    const desktopClose = dialog.querySelector('.info-all-menu-dialog__close, [data-en-close]');
    const triggers = [...document.querySelectorAll(english ? '[data-en-menu]' : '.all-menu')];
    if (!groups || !desktopClose || !triggers.length) return;
    dialog.dataset.mobileMenuReady = 'true';
    const mobile = (window.PortalResponsive || window).matchMedia(english ? '(min-width: 760px) and (width < 1024px)' : '(width < 1024px)');
    const sections = [...groups.querySelectorAll(':scope > section')];
    const copy = english ? {
      size: 'Text size', close: 'Close menu', sizeLabel: 'Menu text size', normal: 'Default', large: 'Large', larger: 'Extra large',
      searchLabel: 'Search all menus', fieldLabel: 'Menu name', placeholder: 'Enter a menu name', search: 'Search menus',
      categories: 'Menu categories', empty: 'No matching menus found.', results: count => `${count} menu results`,
      languageHref: 'information-portal.html', languageCode: 'ko', languageLabel: 'Korean homepage', languageText: 'KOR'
    } : {
      size: '글씨크기', close: '전체메뉴 닫기', sizeLabel: '메뉴 글자 크기', normal: '기본', large: '크게', larger: '매우 크게',
      searchLabel: '전체메뉴 검색', fieldLabel: '메뉴명', placeholder: '메뉴명을 입력해주세요', search: '메뉴 검색',
      categories: '전체메뉴 분류', empty: '검색 결과가 없습니다.', results: count => `검색 결과 ${count}개`,
      languageHref: 'information-english.html', languageCode: 'en', languageLabel: 'English homepage', languageText: 'ENG'
    };
    const header = document.createElement('div');
    header.className = 'info-all-menu-mobile__header';
    header.innerHTML = `
      <div class="info-all-menu-mobile__utility">
        <div class="info-all-menu-mobile__tools">
          <button class="info-all-menu-mobile__tool" data-menu-settings type="button" aria-expanded="false" aria-controls="info-all-menu-settings"><img src="assets/images/common/all-menu-view-mode.svg" width="20" height="20" alt="">${copy.size}</button>
          <span class="info-all-menu-mobile__divider" aria-hidden="true"><img src="assets/images/common/all-menu-utility-divider.svg" width="16" height="1" alt=""></span>
          <a class="info-all-menu-mobile__tool" href="${copy.languageHref}" lang="${copy.languageCode}" hreflang="${copy.languageCode}" aria-label="${copy.languageLabel}"><img src="assets/images/common/all-menu-globe.svg" width="20" height="20" alt="">${copy.languageText}</a>
        </div>
        <button class="info-all-menu-mobile__close" type="button" aria-label="${copy.close}"><img src="assets/images/common/all-menu-mobile-close.svg" width="24" height="24" alt=""></button>
      </div>
      <div class="info-all-menu-mobile__settings krds-text-select__menu" id="info-all-menu-settings" role="group" aria-labelledby="info-all-menu-settings-label" hidden>
        <p id="info-all-menu-settings-label">${copy.sizeLabel}</p>
        <button type="button" class="krds-text-select__option" data-menu-scale="1" aria-pressed="true">${copy.normal}</button>
        <button type="button" class="krds-text-select__option" data-menu-scale="1.1" aria-pressed="false">${copy.large}</button>
        <button type="button" class="krds-text-select__option" data-menu-scale="1.2" aria-pressed="false">${copy.larger}</button>
      </div>
      <form class="info-all-menu-mobile__search" role="search" aria-label="${copy.searchLabel}">
        <div class="info-all-menu-mobile__search-box"><label class="sr-only" for="info-all-menu-keyword">${copy.fieldLabel}</label><input id="info-all-menu-keyword" type="search" placeholder="${copy.placeholder}" autocomplete="off" aria-controls="info-all-menu-results"><button type="submit" aria-label="${copy.search}"><img src="assets/images/information/search.svg" width="20" height="20" alt=""></button></div>
      </form>
      <p class="sr-only" data-menu-search-status role="status" aria-live="polite"></p>`;
    const categories = document.createElement('nav');
    categories.className = 'info-all-menu-mobile__categories';
    categories.setAttribute('aria-label', copy.categories);
    groups.id = 'info-all-menu-results';
    dialog.insertBefore(header, groups);
    dialog.insertBefore(categories, groups);
    const closeButton = header.querySelector('.info-all-menu-mobile__close');
    const search = header.querySelector('input');
    const form = header.querySelector('form');
    const status = header.querySelector('[data-menu-search-status]');
    const settingsButton = header.querySelector('[data-menu-settings]');
    const settings = header.querySelector('.info-all-menu-mobile__settings');
    const scaleButtons = [...header.querySelectorAll('[data-menu-scale]')];
    const empty = document.createElement('p');
    empty.className = 'info-all-menu-mobile__empty';
    empty.textContent = copy.empty;
    empty.hidden = true;
    groups.append(empty);
    const labels = { decision: '연명의료결정제도', advance: '사전연명의료의향서', plan: '연명의료\n계획서', withhold: '연명의료\n유보/중단' };
    const entries = sections.map((section, index) => {
      const heading = section.querySelector('h3');
      const key = section.dataset.menuKey || heading.id.replace('info-all-menu-', '');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = english ? heading.textContent.replace('/', '/\n') : labels[key] || heading.textContent;
      button.setAttribute('aria-controls', heading.id);
      categories.append(button);
      const rows = [...section.querySelectorAll('li')].map(row => ({row, link: row.querySelector('a')}));
      return {section, heading, key, button, rows, index};
    });
    let targetIndex = null;
    const setCurrent = index => entries.forEach(entry => {
      if (entry.index === index) entry.button.setAttribute('aria-current', 'true');
      else entry.button.removeAttribute('aria-current');
    });
    const navigate = index => {
      const entry = entries[index];
      if (!entry || entry.section.hidden || !mobile.matches) return;
      targetIndex = index;
      setCurrent(index);
      const top = groups.scrollTop + entry.section.getBoundingClientRect().top - groups.getBoundingClientRect().top;
      groups.scrollTo({top, behavior: 'auto'});
      // Keep the selected category visible in short screens without scrolling the page.
      const categoryRect = entry.button.getBoundingClientRect();
      const railRect = categories.getBoundingClientRect();
      if (categoryRect.top < railRect.top) categories.scrollTop += categoryRect.top - railRect.top;
      else if (categoryRect.bottom > railRect.bottom) categories.scrollTop += categoryRect.bottom - railRect.bottom;
    };
    entries.forEach(({button, index}) => {
      button.addEventListener('click', () => navigate(index));
      button.addEventListener('keydown', event => {
        const enabled = entries.filter(entry => !entry.button.disabled);
        const current = enabled.findIndex(entry => entry.index === index);
        let next;
        if (event.key === 'ArrowDown') next = (current + 1) % enabled.length;
        else if (event.key === 'ArrowUp') next = (current - 1 + enabled.length) % enabled.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = enabled.length - 1;
        else return;
        if (!enabled.length || event.altKey || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        enabled[next].button.focus();
        navigate(enabled[next].index);
      });
    });
    const normalize = text => text.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g, '');
    const filter = () => {
      const query = mobile.matches ? normalize(search.value) : '';
      let count = 0;
      entries.forEach(entry => {
        let matched = 0;
        entry.rows.forEach(({row, link}) => {
          const show = !query || normalize(link.textContent).includes(query) || normalize(entry.heading.textContent).includes(query);
          row.hidden = !show;
          if (show) matched++;
        });
        entry.section.hidden = matched === 0;
        entry.button.disabled = !mobile.matches || matched === 0;
        count += matched;
      });
      empty.hidden = count > 0;
      status.textContent = query ? copy.results(count) : '';
      targetIndex = null;
      setCurrent(entries.find(entry => !entry.section.hidden)?.index ?? -1);
      groups.scrollTop = 0;
    };
    search.addEventListener('input', event => { if (!event.isComposing) filter(); });
    search.addEventListener('compositionend', filter);
    form.addEventListener('submit', event => {
      event.preventDefault();
      filter();
      entries.flatMap(entry => entry.rows).find(({row, link}) => !row.hidden && link.hasAttribute('href'))?.link.focus();
    });
    const closeSettings = (restore = false) => {
      settings.hidden = true;
      settingsButton.setAttribute('aria-expanded', 'false');
      if (restore) settingsButton.focus();
    };
    settingsButton.addEventListener('click', () => {
      const open = settings.hidden;
      settings.hidden = !open;
      settingsButton.setAttribute('aria-expanded', String(open));
      if (open) scaleButtons.find(button => button.getAttribute('aria-pressed') === 'true')?.focus();
    });
    scaleButtons.forEach(button => button.addEventListener('click', () => {
      dialog.style.setProperty('--info-all-menu-font-scale', button.dataset.menuScale);
      scaleButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      closeSettings(true);
    }));
    dialog.addEventListener('click', event => {
      if (!settings.contains(event.target) && !settingsButton.contains(event.target)) closeSettings();
    });
    // The original desktop focus trap must not include hidden mobile controls or omit the search input.
    dialog.addEventListener('keydown', event => {
      if (!mobile.matches) return;
      if (event.key === 'Escape' && !settings.hidden) {
        event.preventDefault(); event.stopImmediatePropagation(); closeSettings(true); return;
      }
      if (event.key !== 'Tab') return;
      event.stopImmediatePropagation();
      const focusable = [...dialog.querySelectorAll('button:not([disabled]), a[href], input:not([disabled])')].filter(element => element.getClientRects().length > 0);
      const first = focusable[0], last = focusable.at(-1);
      if (event.shiftKey && (document.activeElement === first || !focusable.includes(document.activeElement))) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !focusable.includes(document.activeElement))) {
        event.preventDefault(); first?.focus();
      }
    }, true);
    closeButton.addEventListener('click', () => desktopClose.click());
    const syncPosition = () => {
      if (!mobile.matches || !dialog.open || targetIndex !== null) return;
      const top = groups.getBoundingClientRect().top;
      let current = entries.find(entry => !entry.section.hidden);
      entries.forEach(entry => { if (!entry.section.hidden && entry.section.getBoundingClientRect().top <= top + 24) current = entry; });
      if (current) setCurrent(current.index);
    };
    groups.addEventListener('scroll', syncPosition, {passive: true});
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(type => groups.addEventListener(type, () => { targetIndex = null; }, {passive: true}));
    const updateMode = () => {
      if (english) {
        document.body.classList.toggle('en-compact-menu', mobile.matches);
        dialog.classList.toggle('info-all-menu-dialog', mobile.matches);
        groups.classList.toggle('info-all-menu-dialog__groups', mobile.matches);
        desktopClose.closest('header').classList.toggle('info-all-menu-dialog__header', mobile.matches);
      }
      header.querySelectorAll('button, input').forEach(control => { control.disabled = !mobile.matches || control.hasAttribute('data-menu-unavailable'); });
      search.value = '';
      categories.scrollTop = 0;
      closeSettings();
      filter();
      if (dialog.open) (mobile.matches ? closeButton : desktopClose).focus({preventScroll: true});
    };
    mobile.addEventListener('change', updateMode);
    triggers.forEach(trigger => trigger.addEventListener('click', () => {
      if (!dialog.open || !mobile.matches) return;
      search.value = ''; filter(); closeSettings();
      categories.scrollTop = 0;
      navigate(Math.max(0, entries.findIndex(entry => english ? !!entry.section.querySelector('[aria-current="page"]') : entry.key === document.body.dataset.infoGnb)));
      closeButton.focus({preventScroll: true});
    }));
    dialog.addEventListener('close', () => { if (!dialog.open) { search.value = ''; filter(); closeSettings(); } });
    updateMode();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
  else init();
})();
