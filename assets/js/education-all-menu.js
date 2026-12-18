/* Figma 459:3093. Reuses shared GNB routes and the portal's native dialog pattern. */
(() => {
  const init = () => {
    const trigger = document.querySelector('.all-menu-button');
    const menus = window.educationGnbMenuItems;
    if (!trigger || !menus?.length || document.getElementById('edu-all-menu-dialog')) return;
    // Subpages generate their header after loading the shared GNB script.
    window.initEducationGnb?.();
    const mobile = (window.PortalResponsive || window).matchMedia('(width < 1024px)');
    const nav = document.getElementById('edu-primary-nav');
    const originalControls = trigger.getAttribute('aria-controls');
    const originalPopup = trigger.getAttribute('aria-haspopup');
    const dialog = document.createElement('dialog');
    dialog.id = 'edu-all-menu-dialog';
    dialog.className = 'edu-all-menu-dialog';
    dialog.setAttribute('aria-labelledby', 'edu-all-menu-title');
    dialog.setAttribute('aria-modal', 'true');
    dialog.innerHTML = `
      <header class="edu-all-menu-dialog__header">
        <h2 id="edu-all-menu-title">전체메뉴</h2>
        <button class="edu-all-menu-dialog__close" type="button" aria-label="전체메뉴 닫기" autofocus><img src="assets/images/common/all-menu-close.svg" width="32" height="32" alt=""></button>
      </header>
      <nav class="edu-all-menu-dialog__groups" aria-label="전체메뉴"></nav>
      <p class="edu-all-menu-dialog__status" role="status" aria-live="polite" hidden></p>`;
    document.body.append(dialog);
    const groups = dialog.querySelector('.edu-all-menu-dialog__groups');
    const closeButton = dialog.querySelector('.edu-all-menu-dialog__close');
    const status = dialog.querySelector('.edu-all-menu-dialog__status');
    const labels = {
      '의료기관 교육 과정': '의료기관 교육과정',
      '나의강의실': '나의 강의실',
      '찾아오시는 길': '오시는 길',
      '교육 일정': '교육일정',
      '교육 수강 현황': '교육수강 현황',
      '수강 이력 조회': '수강이력 조회',
    };
    menus.forEach((menu, index) => {
      const section = document.createElement('section');
      const heading = document.createElement('h3');
      heading.id = 'edu-all-menu-group-' + index;
      heading.textContent = labels[menu.title] || menu.title;
      section.setAttribute('aria-labelledby', heading.id);
      const list = document.createElement('ul');
      const links = menu.links.map(link => [...link]);
      // No public education FAQ page exists yet; retain the design label only.
      if (index === 5) links.splice(1, 0, ['FAQ', null]);
      links.forEach(([label, href]) => {
        const row = document.createElement('li');
        const link = document.createElement('a');
        link.textContent = labels[label] || label;
        if (href) link.href = href;
        else {
          link.setAttribute('role', 'link');
          link.setAttribute('aria-disabled', 'true');
          link.tabIndex = 0;
          link.dataset.eduMenuUnavailable = label;
          link.title = label + ' 화면 준비 중';
        }
        row.append(link); list.append(row);
      });
      section.append(heading, list); groups.append(section);
    });
    let backdropPress = false;
    const close = () => { if (dialog.open) dialog.close(); };
    const outside = event => {
      if (event.target !== dialog) return false;
      const rect = dialog.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    };
    dialog.addEventListener('pointerdown', event => { backdropPress = outside(event); });
    dialog.addEventListener('click', event => {
      // The existing GNB outside-click owner must not reset the modal trigger.
      event.stopPropagation();
      const unavailable = event.target.closest('[data-edu-menu-unavailable]');
      if (unavailable) {
        event.preventDefault(); status.hidden = false;
        status.textContent = unavailable.dataset.eduMenuUnavailable + ' 화면은 연결 준비 중입니다.';
      }
      if (backdropPress && outside(event)) close();
      backdropPress = false;
    });
    closeButton.addEventListener('click', close);
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
    dialog.addEventListener('close', () => {
      // Native close is queued; a rapid reopen must remain locked and focused.
      if (dialog.open) return;
      document.documentElement.classList.remove('has-edu-all-menu-open');
      document.body.classList.remove('has-edu-all-menu-open');
      backdropPress = false; status.hidden = true;
      if (!document.getElementById('edu-mobile-menu')?.open) {
        trigger.setAttribute('aria-expanded', 'false');
        trigger.focus({preventScroll: true});
      }
    });
    dialog.addEventListener('keydown', event => {
      const unavailable = event.target.closest('[data-edu-menu-unavailable]');
      if (unavailable && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); unavailable.click(); return; }
      if (event.key !== 'Tab') return;
      const items = [...dialog.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"]')].filter(el => el.getClientRects().length > 0);
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && (document.activeElement === first || !items.includes(document.activeElement))) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !items.includes(document.activeElement))) { event.preventDefault(); first?.focus(); }
    });
    const open = () => {
      if (mobile.matches || dialog.open) return;
      if (typeof dialog.showModal !== 'function') { window.location.href = 'education-sitemap.html'; return; }
      window.closeEducationGnb?.();
      status.hidden = true; status.textContent = ''; backdropPress = false;
      dialog.showModal();
      document.documentElement.classList.add('has-edu-all-menu-open');
      document.body.classList.add('has-edu-all-menu-open');
      groups.scrollTop = 0;
      trigger.setAttribute('aria-expanded', 'true');
      closeButton.focus({preventScroll: true});
    };
    trigger.addEventListener('click', event => {
      if (mobile.matches) return;
      event.preventDefault(); event.stopImmediatePropagation();
      if (dialog.open) close(); else open();
    }, true);
    const updateMode = () => {
      if (mobile.matches) {
        close();
        // The existing home-mobile owner handles its own dialog and ARIA state.
        if (!document.getElementById('edu-mobile-menu')) {
          if (originalControls) trigger.setAttribute('aria-controls', originalControls);
          else trigger.removeAttribute('aria-controls');
          if (originalPopup) trigger.setAttribute('aria-haspopup', originalPopup);
          else trigger.removeAttribute('aria-haspopup');
        }
      } else {
        trigger.setAttribute('aria-controls', dialog.id);
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.setAttribute('aria-expanded', String(dialog.open));
      }
    };
    // Run after the shared GNB's resize/ordinary-menu handlers.
    nav?.addEventListener('click', () => { if (!mobile.matches) trigger.setAttribute('aria-expanded', String(dialog.open)); });
    window.addEventListener('resize', updateMode);
    mobile.addEventListener('change', updateMode);
    window.addEventListener('pagehide', close);
    updateMode();
    if (window.location.hash === '#all-menu') open();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
  else init();
})();
