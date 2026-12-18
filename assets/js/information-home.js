(() => {
  const board = document.querySelector('[data-home-board]');
  if (board) {
    const tabs = [...board.querySelectorAll('[data-home-tab]')];
    const panels = [...board.querySelectorAll('[data-home-panel]')];
    const more = board.querySelector('.home-board__more');
    const destinations = {
      notice: 'information-notice.html',
      resource: 'information-resources.html',
      faq: 'information-faq.html'
    };
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.homeTab;
        tabs.forEach((item) => {
          const active = item === tab;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-selected', String(active));
        });
        panels.forEach((panel) => { panel.hidden = panel.dataset.homePanel !== key; });
        if (more && destinations[key]) {
          more.href = destinations[key];
          more.setAttribute('aria-label', `${tab.textContent.trim()} 더보기`);
        }
      });
    });
  }

  const finder = document.querySelector('[data-home-finder]');
  if (finder) {
    const tabs = [...finder.querySelectorAll('[data-finder-tab]')];
    const panels = [...finder.querySelectorAll('[data-finder-panel]')];
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.finderTab;
        tabs.forEach((item) => {
          const active = item === tab;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-selected', String(active));
        });
        panels.forEach((panel) => { panel.hidden = panel.dataset.finderPanel !== key; });
      });
    });
  }
})();
