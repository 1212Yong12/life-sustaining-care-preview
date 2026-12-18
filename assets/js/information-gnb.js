(() => {
  const menuItems = window.informationMenuItems || [];

  const initInformationGnb = () => {
    const nav = document.getElementById('info-primary-nav');
    if (!nav || nav.dataset.gnbReady === 'true') return;

    const menuList = nav.querySelector('ul');
    const triggers = Array.from(menuList?.querySelectorAll(':scope > li > button') || []);
    const allMenuButton = document.querySelector('.all-menu');
    if (!menuList || !triggers.length || menuItems.length !== triggers.length) return;

    nav.dataset.gnbReady = 'true';
    const submenuLabel = nav.dataset.submenuLabel || '하위 메뉴';

    const panel = document.createElement('section');
    panel.id = 'info-gnb-panel';
    panel.className = 'info-gnb-panel';
    panel.setAttribute('aria-label', submenuLabel);
    panel.hidden = true;
    panel.innerHTML = `
      <div class="info-container info-gnb-panel__inner">
        <div class="info-gnb-panel__heading">
          <h2 data-gnb-panel-title></h2>
        </div>
        <ul class="info-gnb-panel__links" data-gnb-panel-links></ul>
      </div>`;
    nav.append(panel);

    const dim = document.createElement('div');
    dim.className = 'info-gnb-dim';
    dim.hidden = true;
    dim.setAttribute('aria-hidden', 'true');
    document.body.append(dim);

    const panelTitle = panel.querySelector('[data-gnb-panel-title]');
    const panelLinks = panel.querySelector('[data-gnb-panel-links]');
    let openIndex = -1;
    let focusReturnTarget = null;
    let closeTimer = 0;

    triggers.forEach((trigger, index) => {
      const icon = trigger.querySelector('img');
      trigger.id = `info-gnb-trigger-${index + 1}`;
      trigger.dataset.gnbIndex = String(index);
      trigger.setAttribute('aria-controls', panel.id);
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-haspopup', 'true');
      if (icon) {
        icon.width = 20;
        icon.height = 20;
      }
    });

    const appendLinks = (list, item) => {
      item.links.forEach(([label, href, language]) => {
        const listItem = document.createElement('li');
        const link = document.createElement('a');
        if (href) {
          link.href = href;
          if (href === document.body.dataset.infoPage) link.setAttribute('aria-current', 'page');
        } else {
          link.setAttribute('role', 'link');
          link.setAttribute('aria-disabled', 'true');
        }
        link.textContent = label;
        if (href && (language || nav.dataset.linkLanguage)) link.hreflang = language || nav.dataset.linkLanguage;
        listItem.append(link);
        list.append(listItem);
      });
    };

    const renderPanel = (index) => {
      const item = menuItems[index];
      if (!item) return;
      panelTitle.textContent = item.title;
      panelLinks.replaceChildren();
      appendLinks(panelLinks, item);
    };

    const closePanel = (returnFocus = false, immediate = false) => {
      const previous = focusReturnTarget;
      window.clearTimeout(closeTimer);
      triggers.forEach((trigger) => {
        trigger.classList.remove('is-gnb-open');
        trigger.setAttribute('aria-expanded', 'false');
      });
      panel.classList.remove('is-open');
      dim.classList.remove('is-open');
      panel.removeAttribute('aria-labelledby');
      nav.classList.remove('has-open-panel');
      document.body.classList.remove('has-info-gnb-open');
      openIndex = -1;

      const finishClose = () => {
        panel.hidden = true;
        dim.hidden = true;
      };

      if (immediate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) finishClose();
      else closeTimer = window.setTimeout(finishClose, 240);
      if (returnFocus) previous?.focus();
    };

    const openPanel = (index) => {
      const trigger = triggers[index];
      if (!trigger || !menuItems[index]) return;
      window.clearTimeout(closeTimer);
      renderPanel(index);
      triggers.forEach((entry, entryIndex) => {
        const active = entryIndex === index;
        entry.classList.toggle('is-gnb-open', active);
        entry.setAttribute('aria-expanded', String(active));
      });
      panel.hidden = false;
      dim.hidden = false;
      panel.getBoundingClientRect();
      panel.classList.add('is-open');
      dim.classList.add('is-open');
      panel.setAttribute('aria-labelledby', trigger.id);
      panel.setAttribute('aria-label', submenuLabel);
      nav.classList.add('has-open-panel');
      document.body.classList.add('has-info-gnb-open');
      openIndex = index;
      focusReturnTarget = trigger;
    };


    // Figma 454:40665: a separate modal, not the navigation's dropdown panel.
    const initAllMenu = () => {
      if (!allMenuButton) return;
      const dialog = document.createElement('dialog');
      dialog.id = 'info-all-menu-dialog';
      dialog.className = 'info-all-menu-dialog';
      dialog.setAttribute('aria-labelledby', 'info-all-menu-title');
      dialog.setAttribute('aria-modal', 'true');
      dialog.innerHTML = `
        <header class="info-all-menu-dialog__header">
          <h2 id="info-all-menu-title">전체메뉴</h2>
          <button class="info-all-menu-dialog__close" type="button" aria-label="전체메뉴 닫기" autofocus>
            <img src="assets/images/common/all-menu-close.svg" width="32" height="32" alt="">
          </button>
        </header>
        <nav class="info-all-menu-dialog__groups" aria-label="전체메뉴"></nav>`;
      document.body.append(dialog);
      const groups = dialog.querySelector('.info-all-menu-dialog__groups');
      const closeButton = dialog.querySelector('.info-all-menu-dialog__close');
      const titles = { decision: '연명의료결정제도', agency: '기관소개' };
      const ordering = {
        decision: ['배경 및 목적', '주요용어', '주요내용', '관리체계', '기록열람신청', '법령정보자료실'],
        plan: ['연명의료계획서란', '작성 대상', '작성 가능 기관', '작성 시 유의사항', '조회·열람 및 활용', '동영상으로 보는 연명의료계획서'],
      };
      // Keep the approved combined overview and current video-library label.
      // Destinations stay in the shared menu source used by GNB/LNB/sitemap.
      menuItems.forEach((menu) => {
        const section = document.createElement('section');
        const heading = document.createElement('h3');
        const links = document.createElement('ul');
        heading.id = `info-all-menu-${menu.key}`;
        heading.textContent = titles[menu.key] || menu.title;
        section.setAttribute('aria-labelledby', heading.id);
        const order = ordering[menu.key];
        const sorted = order ? [...menu.links].sort((a, b) => {
          const rank = label => order.includes(label) ? order.indexOf(label) : order.length;
          return rank(a[0]) - rank(b[0]);
        }) : menu.links;
        appendLinks(links, { links: sorted });
        section.append(heading, links);
        groups.append(section);
      });
      allMenuButton.setAttribute('aria-controls', dialog.id);
      allMenuButton.setAttribute('aria-haspopup', 'dialog');
      allMenuButton.setAttribute('aria-expanded', 'false');

      const close = () => { if (dialog.open) dialog.close(); };
      const outside = event => {
        if (event.target !== dialog) return false;
        const rect = dialog.getBoundingClientRect();
        return event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom;
      };
      let backdropPress = false;
      let returnFocus = null;
      dialog.addEventListener('pointerdown', event => { backdropPress = outside(event); });
      dialog.addEventListener('click', event => {
        if (backdropPress && outside(event)) close();
        backdropPress = false;
      });
      closeButton.addEventListener('click', close);
      dialog.addEventListener('cancel', event => {
        event.preventDefault();
        close();
      });
      dialog.addEventListener('close', () => {
        // A delayed close event from a fast reopen must not unlock the open modal.
        if (dialog.open) return;
        document.documentElement.classList.remove('has-info-all-menu-open');
        document.body.classList.remove('has-info-all-menu-open');
        allMenuButton.setAttribute('aria-expanded', 'false');
        backdropPress = false;
        returnFocus?.focus({ preventScroll: true });
      });
      dialog.addEventListener('keydown', event => {
        if (event.key !== 'Tab') return;
        const focusable = Array.from(dialog.querySelectorAll('button:not([disabled]), a[href]'));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      });
      allMenuButton.addEventListener('click', () => {
        if (dialog.open) { close(); return; }
        closePanel(false, true);
        returnFocus = allMenuButton;
        dialog.showModal();
        document.documentElement.classList.add('has-info-all-menu-open');
        document.body.classList.add('has-info-all-menu-open');
        allMenuButton.setAttribute('aria-expanded', 'true');
        closeButton.focus({ preventScroll: true });
      });
    };

    triggers.forEach((trigger, index) => {
      trigger.addEventListener('click', () => {
        if (openIndex === index) closePanel();
        else openPanel(index);
      });

      trigger.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        const nextIndex = (index + direction + triggers.length) % triggers.length;
        triggers[nextIndex].focus();
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && openIndex >= 0) {
        event.preventDefault();
        closePanel(true);
      }
    });

    initAllMenu();

    document.addEventListener('click', (event) => {
      if (!nav.contains(event.target) && !allMenuButton?.contains(event.target)) closePanel();
    });

    dim.addEventListener('click', () => closePanel());
    nav.addEventListener('portal:close-gnb', () => closePanel(false, true));
    window.addEventListener('resize', () => closePanel());
  };

  window.initInformationGnb = initInformationGnb;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInformationGnb, { once: true });
  } else {
    initInformationGnb();
  }
})();
