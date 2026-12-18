(() => {
  const menuItems = [
    {
      title: '관리기관 소개',
      href: 'education-agency.html',
      links: [
        ['관리기관 소개', 'education-agency.html'],
        ['찾아오시는 길', 'education-directions.html'],
      ],
    },
    {
      title: '등록기관 교육과정',
      href: 'education-overview.html',
      links: [
        ['교육개요', 'education-overview.html'],
        ['교육 일정', 'education-schedule.html'],
        ['교육과정', 'education-course-basic.html'],
      ],
    },
    {
      title: '의료기관 교육과정',
      href: 'education-medical-overview.html',
      links: [
        ['교육개요', 'education-medical-overview.html'],
        ['교육 일정', 'education-medical-schedule.html'],
        ['교육과정', 'education-medical-course-basic.html'],
      ],
    },
    {
      title: '이러닝',
      href: 'education-elearning-overview.html',
      links: [
        ['교육개요', 'education-elearning-overview.html'],
        ['등록기관 대상', 'education-elearning-registered.html'],
        ['의료기관 대상', 'education-elearning-medical.html'],
        ['대국민 대상', 'education-elearning-public.html'],
      ],
    },
    {
      title: '나의강의실',
      href: 'education-my-courses-waiting.html',
      links: [
        ['교육 수강 현황', 'education-my-courses-waiting.html'],
        ['수강 이력 조회', 'education-my-history.html'],
        ['개인정보 확인', 'education-my-profile.html'],
      ],
    },
    {
      title: '교육지원센터',
      href: 'education-support-notice.html',
      links: [
        ['공지사항', 'education-support-notice.html'],
        ['1:1상담', 'education-support-consult.html'],
        ['자료실', 'education-support-material.html'],
        ['교육안내', 'education-support-guide.html'],
        ['추가교육 신청', 'education-support-extra.html'],
      ],
    },
  ];

  // Mobile full-menu uses the same routes as the desktop GNB.
  window.educationGnbMenuItems = menuItems;

  const initEducationGnb = () => {
    const nav = document.getElementById('edu-primary-nav');
    if (!nav || nav.dataset.gnbReady === 'true') return;

    const menuList = nav.querySelector('ul');
    const triggers = Array.from(menuList?.querySelectorAll(':scope > li > button') || []);
    const allMenuButton = document.querySelector('.all-menu-button');
    if (!menuList || !triggers.length) return;

    nav.dataset.gnbReady = 'true';

    const panel = document.createElement('section');
    panel.id = 'edu-gnb-panel';
    panel.className = 'edu-gnb-panel';
    panel.setAttribute('aria-label', '하위 메뉴');
    panel.hidden = true;
    panel.innerHTML = `
      <div class="edu-container edu-gnb-panel__inner">
        <div class="edu-gnb-panel__heading">
          <h2 data-gnb-panel-title></h2>
        </div>
        <ul class="edu-gnb-panel__links" data-gnb-panel-links></ul>
      </div>`;
    nav.append(panel);

    const dim = document.createElement('div');
    dim.className = 'edu-gnb-dim';
    dim.hidden = true;
    dim.setAttribute('aria-hidden', 'true');
    document.body.append(dim);

    const panelTitle = panel.querySelector('[data-gnb-panel-title]');
    const panelLinks = panel.querySelector('[data-gnb-panel-links]');
    let openIndex = -1;
    let closeTimer = 0;

    triggers.forEach((trigger, index) => {
      const item = menuItems[index];
      if (!item) return;
      const icon = trigger.querySelector('img');
      trigger.id = `edu-gnb-trigger-${index + 1}`;
      trigger.dataset.gnbIndex = String(index);
      trigger.setAttribute('aria-controls', panel.id);
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-haspopup', 'true');
      if (icon) {
        icon.src = 'assets/images/education/gnb-arrow-default.svg';
        icon.width = 20;
        icon.height = 20;
      }
    });

    const renderPanel = (index) => {
      const item = menuItems[index];
      if (!item) return;
      panelTitle.textContent = item.title;
      panelLinks.replaceChildren();

      item.links.forEach(([label, href]) => {
        const listItem = document.createElement('li');
        const link = document.createElement('a');
        link.href = href;
        link.textContent = label;
        listItem.append(link);
        panelLinks.append(listItem);
      });
    };

    const closePanel = (returnFocus = false) => {
      const previous = triggers[openIndex];
      window.clearTimeout(closeTimer);
      triggers.forEach((trigger) => {
        trigger.classList.remove('is-gnb-open');
        trigger.setAttribute('aria-expanded', 'false');
      });
      panel.classList.remove('is-open');
      dim.classList.remove('is-open');
      panel.removeAttribute('aria-labelledby');
      nav.classList.remove('has-open-panel');
      nav.classList.remove('is-open');
      document.body.classList.remove('has-edu-gnb-open');
      allMenuButton?.setAttribute('aria-expanded', 'false');
      openIndex = -1;

      const finishClose = () => {
        panel.hidden = true;
        dim.hidden = true;
      };

      if ((window.PortalResponsive || window).matchMedia('(prefers-reduced-motion: reduce)').matches) finishClose();
      else closeTimer = window.setTimeout(finishClose, 240);
      if (returnFocus) previous?.focus();
    };

    // The full-menu modal closes any existing dropdown through its owner.
    window.closeEducationGnb = closePanel;

    const openPanel = (index) => {
      const trigger = triggers[index];
      if (!trigger || !menuItems[index]) return;
      window.clearTimeout(closeTimer);
      renderPanel(index);
      triggers.forEach((item, itemIndex) => {
        const active = itemIndex === index;
        item.classList.toggle('is-gnb-open', active);
        item.setAttribute('aria-expanded', String(active));
      });
      panel.hidden = false;
      dim.hidden = false;
      panel.getBoundingClientRect();
      panel.classList.add('is-open');
      dim.classList.add('is-open');
      panel.setAttribute('aria-labelledby', trigger.id);
      nav.classList.add('has-open-panel');
      document.body.classList.add('has-edu-gnb-open');
      allMenuButton?.setAttribute('aria-expanded', 'true');
      openIndex = index;
    };

    triggers.forEach((trigger, index) => {
      trigger.addEventListener('click', (event) => {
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

    nav.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && openIndex >= 0) {
        event.preventDefault();
        closePanel(true);
      }
    });

    allMenuButton?.addEventListener('click', () => {
      if ((window.PortalResponsive || window).matchMedia('(width < 1024px)').matches) {
        const expanded = allMenuButton.getAttribute('aria-expanded') === 'true';
        if (expanded) {
          closePanel();
        } else {
          allMenuButton.setAttribute('aria-expanded', 'true');
          nav.classList.add('is-open');
          dim.hidden = false;
          dim.getBoundingClientRect();
          dim.classList.add('is-open');
          document.body.classList.add('has-edu-gnb-open');
        }
        return;
      }

      if (openIndex >= 0) closePanel();
      else openPanel(0);
    });

    document.addEventListener('click', (event) => {
      if (!nav.contains(event.target) && !allMenuButton?.contains(event.target)) closePanel();
    });

    dim.addEventListener('click', () => closePanel());

    window.addEventListener('resize', () => {
      if ((window.PortalResponsive || window).matchMedia('(min-width: 1024px)').matches) {
        nav.classList.remove('is-open');
        allMenuButton?.setAttribute('aria-expanded', 'false');
      }
      closePanel();
    });
  };

  window.initEducationGnb = initEducationGnb;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initEducationGnb, { once: true });
  else initEducationGnb();
})();
