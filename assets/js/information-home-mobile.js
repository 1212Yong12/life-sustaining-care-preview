/* Progressive enhancement for the information home; shared navigation stays intact. */
(() => {
  if (!document.body.classList.contains('information-home')) return;

  function connectTabs(rootSelector, tabKey, panelKey, prefix) {
    const root = document.querySelector(rootSelector);
    if (!root) return;
    const tabs = [...root.querySelectorAll(`[data-${tabKey}]`)];
    const panels = [...root.querySelectorAll(`[data-${panelKey}]`)];
    tabs.forEach((tab, index) => {
      const value = tab.getAttribute(`data-${tabKey}`);
      const panel = panels.find((item) => item.getAttribute(`data-${panelKey}`) === value);
      tab.id = `${prefix}-tab-${value}`;
      tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
      if (panel) {
        panel.id = `${prefix}-panel-${value}`;
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
        panel.tabIndex = 0;
        tab.setAttribute('aria-controls', panel.id);
      }
      // information-home.js owns selected/hidden state; reuse its click behavior.
      tab.addEventListener('click', () => {
        tabs.forEach((item) => { item.tabIndex = item === tab ? 0 : -1; });
      });
      tab.addEventListener('keydown', (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;
        event.preventDefault();
        tabs[next].click();
        tabs[next].focus();
      });
    });
  }

  connectTabs('[data-home-board]', 'home-tab', 'home-panel', 'home-news');
  connectTabs('[data-home-finder]', 'finder-tab', 'finder-panel', 'home-institution');

  const promotionGrid = document.querySelector('.info-home-promotion__grid');
  const promotionAside = promotionGrid?.querySelector('.info-home-promotion__aside');
  const promotionList = promotionGrid?.querySelector('.home-promotion-list');
  const mediaList = promotionGrid?.querySelector('.home-media');
  const sns = promotionGrid?.querySelector('.home-sns');
  if (promotionAside && promotionList && mediaList && sns) {
    const narrow = (window.PortalResponsive || window).matchMedia('(width < 760px)');
    function updatePromotionOrder() {
      // Move the original articles so visual, reading and keyboard order agree.
      // SNS stays in the middle; tablet/desktop restores the original grouping.
      const focused = document.activeElement;
      const retainFocus = promotionGrid.contains(focused);
      promotionAside.insertBefore(narrow.matches ? promotionList : mediaList, sns);
      promotionGrid.append(narrow.matches ? mediaList : promotionList);
      if (retainFocus) focused.focus({preventScroll: true});
    }
    updatePromotionOrder();
    narrow.addEventListener('change', updatePromotionOrder);
  }

  const mobile = (window.PortalResponsive || window).matchMedia('(width < 1024px)');
  const district = document.querySelector('.home-finder__form select[name="district"]');
  const districtWasDisabled = district?.disabled;
  // The supplied publishing design has one banner image, not five real slides.
  const bannerControls = [...document.querySelectorAll('.home-banner button')].map((button) => ({
    button,
    disabled: button.disabled,
    title: button.getAttribute('title'),
  }));
  function updateMobileState() {
    // A hidden desktop district must not silently filter a mobile search.
    if (district) district.disabled = mobile.matches || districtWasDisabled;
    bannerControls.forEach(({ button, disabled, title }) => {
      button.disabled = mobile.matches || disabled;
      if (mobile.matches) button.title = '배너 디자인 예시: 현재 제공된 이미지는 1개입니다.';
      else if (title === null) button.removeAttribute('title');
      else button.setAttribute('title', title);
    });
  }
  updateMobileState();
  mobile.addEventListener('change', updateMobileState);
})();
