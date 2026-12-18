/* English portal navigation, shared by the homepage and English subpages. */
(() => {
  const menus = [
    ['Policy & Legislations', [
      ['Overview', 'information-english-overview.html', 'en'], ['Terms', 'information-english-terms.html', 'en'],
      ['Contents', 'information-english-contents.html', 'en'], ['System', 'information-english-system.html', 'en'],
      ['Relevant Laws', 'information-english-laws.html', 'en']
    ]],
    ['Advance Directives', [
      ['What is an Advance Directive', 'information-english-advance-directives.html', 'en'],
      ['How to write', 'information-english-advance-directives-how-to-write.html', 'en']
    ]],
    ['Life-sustaining Treatment Plans', [
      ['What is a LST Plan', 'information-english-treatment-plans.html', 'en'],
      ['How to prepare', 'information-english-treatment-plans-how-to-prepare.html', 'en']
    ]],
    ['Withholding/Withdrawing', [
      ['Requirements', 'information-english-withhold-withdraw-requirements.html', 'en'],
      ['How to verify the decisions on LST', 'information-english-withhold-withdraw-confirmation.html', 'en'],
      ['Procedure Diagram', 'information-english-withhold-withdraw-procedure.html', 'en']
    ]],
    ['About us', [
      ['Greeting', 'information-english-about-greeting.html', 'en'],
      ['Introduction to KoNIBP', 'information-english-about-introduction.html', 'en'],
      ['Location', 'information-english-about-location.html', 'en']
    ]]
  ];
  const navigation = document.querySelector('[data-en-navigation]');
  const groups = document.querySelector('[data-en-menu-groups]');
  // Share the Korean information portal's GNB controller and state styles.
  window.informationMenuItems = menus.map(([title, links], index) => ({ key: `english-${index + 1}`, title, links }));
  const list = links => {
    const ul = document.createElement('ul');
    links.forEach(([label, href, language = 'ko']) => {
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = href; a.hreflang = language; a.textContent = label;
      if (href === document.body.dataset.infoPage) a.setAttribute('aria-current', 'page');
      li.append(a); ul.append(li);
    });
    return ul;
  };
  menus.forEach(([title, links], index) => {
    const item = document.createElement('li'), trigger = document.createElement('button'), text = document.createElement('span'), icon = document.createElement('img');
    trigger.type = 'button'; text.textContent = title;
    if (links.some(([, href]) => href === document.body.dataset.infoPage)) { trigger.classList.add('is-active'); trigger.setAttribute('aria-current', 'page'); }
    icon.src = 'assets/images/common/gnb-chevron-down.svg'; icon.alt = ''; icon.width = 20; icon.height = 20;
    trigger.append(text, icon); item.append(trigger); navigation.append(item);
    const section = document.createElement('section'), heading = document.createElement('h3'); heading.textContent = title; heading.id = `en-menu-heading-${index + 1}`; section.dataset.menuKey = `english-${index + 1}`; section.append(heading, list(links)); groups.append(section);
  });
  document.querySelectorAll('[data-en-policy-nav], [data-en-section-nav]').forEach(sidebar => {
    const sectionTitle = sidebar.dataset.enSectionNav || 'Policy & Legislations';
    const section = menus.find(([title]) => title === sectionTitle);
    if (section) sidebar.append(list(section[1]));
  });
  document.addEventListener('click', event => document.querySelectorAll('.en-language[open]').forEach(detail => { if (!detail.contains(event.target)) detail.open = false; }));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const detail = document.activeElement?.closest('details[open]');
    if (detail) { detail.open = false; detail.querySelector('summary').focus(); }
  });
  const menu = document.querySelector('#en-all-menu'), guide = document.querySelector('.en-guide');
  const dialogStates = new WeakMap();
  const openDialog = (dialog, trigger) => {
    if (dialog.open) return;
    navigation.closest('nav').dispatchEvent(new Event('portal:close-gnb'));
    const state = dialogStates.get(dialog) || { previousOverflow: document.body.style.overflow };
    state.trigger = trigger;
    dialogStates.set(dialog, state);
    dialog.showModal(); document.body.style.overflow = 'hidden';
    document.querySelectorAll('[data-en-menu]').forEach(button => { if (dialog === menu) button.setAttribute('aria-expanded', 'true'); });
    dialog.querySelector('[data-en-close]').focus();
  };
  document.querySelectorAll('[data-en-menu]').forEach(button => { button.setAttribute('aria-controls', menu.id); button.setAttribute('aria-haspopup', 'dialog'); button.setAttribute('aria-expanded', 'false'); button.addEventListener('click', () => openDialog(menu, button)); });
  document.querySelector('[data-en-guide]').addEventListener('click', event => openDialog(guide, event.currentTarget));
  document.querySelectorAll('[data-en-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('close', () => {
      // A close event may arrive after this dialog has already reopened.
      if (dialog.open) return;
      const state = dialogStates.get(dialog);
      if (!state) return;
      dialogStates.delete(dialog);
      document.body.style.overflow = state.previousOverflow;
      if (dialog === menu) document.querySelectorAll('[data-en-menu]').forEach(button => button.setAttribute('aria-expanded', 'false'));
      state.trigger.focus({preventScroll: true});
    });
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const items = [...dialog.querySelectorAll('a[href], button:not([disabled])')].filter(e => e.getClientRects().length), first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
  });
  const partners = document.querySelector('.en-partner-list'), viewport = document.querySelector('.en-partner-viewport');
  const pause = document.querySelector('[data-en-partner="pause"]');
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches, hovered = false;
  const updatePause = () => { pause.setAttribute('aria-pressed', String(paused)); pause.setAttribute('aria-label', paused ? 'Resume automatic rotation' : 'Pause automatic rotation'); };
  const move = forward => { if (forward) partners.append(partners.firstElementChild); else partners.prepend(partners.lastElementChild); };
  document.querySelector('[data-en-partner="next"]').addEventListener('click', () => move(true));
  document.querySelector('[data-en-partner="previous"]').addEventListener('click', () => move(false));
  pause.addEventListener('click', () => { paused = !paused; updatePause(); }); updatePause();
  viewport.addEventListener('mouseenter', () => { hovered = true; }); viewport.addEventListener('mouseleave', () => { hovered = false; });
  const timer = setInterval(() => { if (!paused && !hovered && !document.hidden && partners.scrollWidth > viewport.clientWidth) move(true); }, 5000);
  window.addEventListener('pagehide', () => clearInterval(timer), {once: true});
})();
