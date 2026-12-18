(() => {
  const tablist = document.querySelector('[data-key-content-tabs]');
  if (!tablist || tablist.dataset.initialized === 'true') return;

  const tabs = [...tablist.querySelectorAll('a[href^="#"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('href').slice(1)));
  if (!tabs.length || panels.some(panel => !panel)) return;

  tablist.dataset.initialized = 'true';
  tablist.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[index].id);
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].tabIndex = 0;
  });

  const select = (index, { focus = false, updateHistory = false } = {}) => {
    tabs.forEach((tab, itemIndex) => {
      const active = index === itemIndex;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[itemIndex].hidden = !active;
    });
    if (updateHistory) {
      const hash = tabs[index].getAttribute('href');
      if (location.hash !== hash) {
        try {
          history.pushState(null, '', hash);
        } catch {
          // Local file hosts may restrict History API; native anchors still work.
          location.hash = hash;
        }
      }
    }
    if (focus) tabs[index].focus();
  };

  const syncLocation = () => {
    const index = tabs.findIndex(tab => tab.getAttribute('href') === location.hash);
    select(index < 0 ? 0 : index);
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0) return;
      event.preventDefault();
      select(index, { focus: true, updateHistory: true });
    });
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else if (event.key === ' ') next = index;
      else return;
      event.preventDefault();
      select(next, { focus: true, updateHistory: true });
    });
  });

  window.addEventListener('hashchange', syncLocation);
  window.addEventListener('popstate', syncLocation);
  syncLocation();
})();
