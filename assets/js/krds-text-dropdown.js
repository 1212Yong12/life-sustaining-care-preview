(() => {
  if (window.__krdsTextDropdownInitialized) return;
  window.__krdsTextDropdownInitialized = true;

  let dropdownIndex = 0;
  const dropdowns = [];

  function closeDropdown(item, restoreFocus = false) {
    item.button.setAttribute('aria-expanded', 'false');
    item.menu.hidden = true;
    if (restoreFocus) item.button.focus();
  }

  function closeOthers(current) {
    dropdowns.forEach((item) => {
      if (item !== current) closeDropdown(item);
    });
  }

  function ensureArrow(button) {
    let arrow = button.querySelector('.krds-text-select__arrow');
    if (arrow) return;
    const oldArrow = button.querySelector('[aria-hidden="true"]');
    const existingImages = [...button.querySelectorAll('img:not(.utility-globe)')];
    arrow = existingImages.at(-1) || document.createElement('img');
    arrow.classList.add('krds-text-select__arrow');
    arrow.src = 'assets/images/admin/select/arrow-small.svg';
    arrow.alt = '';
    if (oldArrow) oldArrow.replaceWith(arrow);
    else if (!arrow.parentNode) button.appendChild(arrow);
  }

  function enhance(button, options, onSelect, size = 'small') {
    if (!button || button.closest('.krds-text-select')) return;
    // Navigation uses real links; font/language controls retain listbox behavior.
    const isNavigation = options.every(option => typeof option === 'object' && option.href);
    const optionSelector = isNavigation ? '[role="menuitem"]' : '[role="option"]';
    dropdownIndex += 1;
    const wrapper = document.createElement('span');
    wrapper.className = `krds-text-select krds-text-select--${size}`;
    const menu = document.createElement('span');
    const menuId = `krds-text-select-menu-${dropdownIndex}`;
    menu.className = 'krds-text-select__menu';
    menu.id = menuId;
    menu.hidden = true;
    if (isNavigation) {
      menu.style.width = 'max-content';
      menu.style.minWidth = 'min(240px, calc(100vw - 32px))';
    }
    menu.setAttribute('role', isNavigation ? 'menu' : 'listbox');
    menu.setAttribute('aria-label', `${button.textContent.trim()} 선택`);

    button.parentNode.insertBefore(wrapper, button);
    wrapper.appendChild(button);
    wrapper.appendChild(menu);
    button.classList.add('krds-text-select__trigger');
    button.setAttribute('aria-haspopup', isNavigation ? 'menu' : 'listbox');
    button.setAttribute('aria-controls', menuId);
    button.setAttribute('aria-expanded', 'false');
    ensureArrow(button);

    options.forEach((entry, index) => {
      const label = isNavigation ? entry.label : entry;
      const option = document.createElement(isNavigation ? 'a' : 'button');
      if (isNavigation) option.href = entry.href;
      else option.type = 'button';
      option.className = 'krds-text-select__option';
      const optionLabel = document.createElement('span');
      optionLabel.className = 'krds-text-select__option-label';
      optionLabel.textContent = label;
      option.appendChild(optionLabel);
      option.title = label;
      option.setAttribute('role', isNavigation ? 'menuitem' : 'option');
      if (!isNavigation) option.setAttribute('aria-selected', String(index === 0));
      option.addEventListener('click', (event) => {
        event.stopPropagation();
        menu.querySelectorAll('[role="option"]').forEach((item) => item.setAttribute('aria-selected', String(item === option)));
        onSelect?.(label, index);
        closeDropdown(item, true);
      });
      option.addEventListener('keydown', (event) => {
        const items = [...menu.querySelectorAll(optionSelector)];
        const currentIndex = items.indexOf(option);
        let target = null;
        if (event.key === 'ArrowDown') target = items[(currentIndex + 1) % items.length];
        if (event.key === 'ArrowUp') target = items[(currentIndex - 1 + items.length) % items.length];
        if (event.key === 'Home') target = items[0];
        if (event.key === 'End') target = items.at(-1);
        if (target) {
          event.preventDefault();
          target.focus();
        }
        if (event.key === 'Escape') {
          event.preventDefault();
          closeDropdown(item, true);
        }
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          option.click();
        }
      });
      menu.appendChild(option);
    });

    const item = { button, menu };
    dropdowns.push(item);
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      const open = button.getAttribute('aria-expanded') === 'true';
      closeOthers(item);
      button.setAttribute('aria-expanded', String(!open));
      menu.hidden = open;
      if (!open) menu.querySelector(isNavigation ? optionSelector : '[aria-selected="true"]')?.focus();
    });
    button.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' && button.getAttribute('aria-expanded') !== 'true') {
        event.preventDefault();
        button.click();
      }
    });
  }

  const educationFont = document.querySelector('.utility-select');
  enhance(educationFont, ['기본', '크게', '매우 크게'], (_, index) => {
    document.documentElement.style.setProperty('--portal-font-scale', String([1, 1.1, 1.2][index]));
    document.body.style.fontSize = `${[100, 110, 120][index]}%`;
  });

  const infoUtilityButtons = [...document.querySelectorAll('.info-header .utility > button')];
  enhance(infoUtilityButtons[0], [
    { label: '의료인', href: 'information-professional-decision-process.html' },
    { label: '의료기관윤리위원회', href: 'information-ethics-committee-requirements.html' },
    { label: '사전연명의료의향서 등록기관', href: 'information-registrar-criteria.html' },
  ]);
  enhance(infoUtilityButtons[1], ['기본', '크게', '매우 크게'], (_, index) => {
    document.documentElement.style.setProperty('--portal-font-scale', String([1, 1.1, 1.2][index]));
    document.body.style.fontSize = `${[100, 110, 120][index]}%`;
  });
  enhance(infoUtilityButtons[2], [
    { label: '한국어', href: 'information-portal.html' },
    { label: 'English', href: 'information-english.html' },
  ]);

  const nativeDropdowns = [];
  const nativeSelector = [
    'body[data-static-page] select:not(.krds-calendar__select)',
    'body.subpage-body select:not(.krds-calendar__select)',
    'body.information-page select:not(.krds-calendar__select)',
    'body.information-popup-page select:not(.krds-calendar__select)',
    'body.account-body select:not(.krds-calendar__select)',
    '.classroom-app select:not(.krds-calendar__select)',
  ].join(',');

  function closeNativeDropdown(item, restoreFocus = false) {
    item.wrapper.classList.remove('is-open');
    item.trigger.setAttribute('aria-expanded', 'false');
    item.menu.hidden = true;
    if (restoreFocus) item.trigger.focus();
  }

  function closeOtherNativeDropdowns(current) {
    nativeDropdowns.forEach((item) => {
      if (item !== current) closeNativeDropdown(item);
    });
  }

  function selectLabel(select) {
    const ariaLabel = select.getAttribute('aria-label');
    if (ariaLabel) return ariaLabel;
    const idLabel = select.id ? document.querySelector(`label[for="${CSS.escape(select.id)}"]`) : null;
    const label = idLabel || select.closest('label');
    if (!label) return select.name || '선택';
    const directText = [...label.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent.trim())
      .filter(Boolean)
      .join(' ');
    return directText || label.querySelector(':scope > span')?.textContent.trim() || select.name || '선택';
  }

  function isSmallNativeSelect(select) {
    return select.matches('.krds-control--small, .count-select') || Boolean(select.closest(
      '.list-toolbar, .table-toolbar, .result-head, .table-actions, .stats-table-toolbar, .info-board-filter',
    ));
  }

  function isCountSelect(select) {
    return select.matches('.count-select') || (
      select.options.length > 0
      && [...select.options].every(option => /^\d+\s*개(?:씩)?(?:\s*보기)?$/.test(option.textContent.trim()))
    );
  }

  function syncNativeDropdown(item) {
    const { select, wrapper, trigger, triggerLabel, menu, label } = item;
    const selected = select.options[select.selectedIndex] || select.options[0];
    const selectedText = selected?.textContent.trim() || '선택해주세요.';
    const options = [...select.options];

    if (menu.children.length !== options.length) {
      menu.replaceChildren();
      options.forEach((option, index) => {
        const optionButton = document.createElement('button');
        optionButton.type = 'button';
        optionButton.className = 'krds-dropdown__option';
        const optionLabel = document.createElement('span');
        optionLabel.className = 'krds-dropdown__option-label';
        optionButton.appendChild(optionLabel);
        optionButton.dataset.optionIndex = String(index);
        optionButton.setAttribute('role', 'option');
        optionButton.disabled = option.disabled;
        optionButton.setAttribute('aria-disabled', String(option.disabled));
        optionButton.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          if (option.disabled) return;
          select.selectedIndex = index;
          select.dispatchEvent(new Event('input', { bubbles: true }));
          select.dispatchEvent(new Event('change', { bubbles: true }));
          syncNativeDropdown(item);
          closeNativeDropdown(item, true);
        });
        optionButton.addEventListener('keydown', (event) => {
          const enabledOptions = [...menu.querySelectorAll('.krds-dropdown__option:not(:disabled)')];
          const currentIndex = enabledOptions.indexOf(optionButton);
          let target = null;
          if (event.key === 'ArrowDown') target = enabledOptions[(currentIndex + 1) % enabledOptions.length];
          if (event.key === 'ArrowUp') target = enabledOptions[(currentIndex - 1 + enabledOptions.length) % enabledOptions.length];
          if (event.key === 'Home') target = enabledOptions[0];
          if (event.key === 'End') target = enabledOptions.at(-1);
          if (target) {
            event.preventDefault();
            target.focus();
          }
          if (event.key === 'Escape') {
            event.preventDefault();
            closeNativeDropdown(item, true);
          }
          if (event.key === 'Tab') closeNativeDropdown(item);
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            optionButton.click();
          }
        });
        menu.appendChild(optionButton);
      });
    }

    [...menu.children].forEach((optionButton, index) => {
      const option = options[index];
      optionButton.querySelector('.krds-dropdown__option-label').textContent = option.textContent.trim();
      optionButton.title = option.textContent.trim();
      optionButton.disabled = option.disabled;
      optionButton.setAttribute('aria-disabled', String(option.disabled));
      optionButton.setAttribute('aria-selected', String(index === select.selectedIndex));
    });

    triggerLabel.textContent = selectedText;
    trigger.title = selectedText;
    trigger.disabled = select.disabled;
    trigger.setAttribute('aria-label', `${label}: ${selectedText}`);
    trigger.setAttribute('aria-invalid', select.getAttribute('aria-invalid') || 'false');
    wrapper.classList.toggle('is-placeholder', !selected || selected.value === '');
    wrapper.classList.toggle('is-completed', Boolean(selected && selected.value !== ''));
    wrapper.classList.toggle('is-disabled', select.disabled || select.classList.contains('is-disabled'));
    wrapper.classList.toggle('is-view', select.classList.contains('is-view'));
    wrapper.classList.toggle('is-error', select.classList.contains('is-error') || select.getAttribute('aria-invalid') === 'true');
  }

  function enhanceNativeSelect(select, index) {
    if (
      select.multiple
      || Number(select.getAttribute('size') || 1) > 1
      || select.classList.contains('krds-native-select')
      || select.closest('.krds-dropdown')
    ) return;

    const rect = select.getBoundingClientRect();
    const parentDisplay = getComputedStyle(select.parentElement).display;
    const wrapper = document.createElement('span');
    const trigger = document.createElement('button');
    const triggerLabel = document.createElement('span');
    const menu = document.createElement('span');
    const menuId = `krds-select-menu-${index + 1}`;
    const label = selectLabel(select);
    const isCount = isCountSelect(select);
    const isSmall = isSmallNativeSelect(select) || isCount;
    const isLarge = select.classList.contains('krds-control--large');

    wrapper.className = `krds-dropdown${isLarge ? ' krds-dropdown--large' : ''}${isSmall ? ' krds-dropdown--small' : ''}${isCount ? ' krds-dropdown--count' : ''}`;
    if ((parentDisplay === 'flex' || parentDisplay === 'inline-flex') && rect.width > 1) {
      wrapper.style.width = `${Math.round(rect.width * 1000) / 1000}px`;
      wrapper.style.flex = isCount ? '0 0 auto' : '0 1 auto';
    }

    trigger.type = 'button';
    trigger.className = 'krds-dropdown__trigger';
    triggerLabel.className = 'krds-dropdown__label';
    trigger.appendChild(triggerLabel);
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-controls', menuId);
    trigger.setAttribute('aria-expanded', 'false');
    if (select.hasAttribute('required')) trigger.setAttribute('aria-required', 'true');
    if (select.getAttribute('aria-describedby')) trigger.setAttribute('aria-describedby', select.getAttribute('aria-describedby'));

    menu.className = 'krds-dropdown__menu';
    menu.id = menuId;
    menu.hidden = true;
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-label', label);

    select.insertAdjacentElement('afterend', wrapper);
    wrapper.append(trigger, menu);
    select.classList.add('krds-native-select');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');

    const item = { select, wrapper, trigger, triggerLabel, menu, label };
    nativeDropdowns.push(item);
    syncNativeDropdown(item);

    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (trigger.disabled) return;
      const open = wrapper.classList.contains('is-open');
      closeOtherNativeDropdowns(item);
      wrapper.classList.toggle('is-open', !open);
      trigger.setAttribute('aria-expanded', String(!open));
      menu.hidden = open;
      if (!open) menu.querySelector('[aria-selected="true"]:not(:disabled)')?.focus();
    });

    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        if (!wrapper.classList.contains('is-open')) trigger.click();
      }
    });
    select.addEventListener('change', () => syncNativeDropdown(item));
    select.addEventListener('focus', () => trigger.focus());
    select.form?.addEventListener('reset', () => window.setTimeout(() => syncNativeDropdown(item)));
  }

  [...document.querySelectorAll(nativeSelector)].forEach(enhanceNativeSelect);

  document.addEventListener('click', () => {
    dropdowns.forEach((item) => closeDropdown(item));
    nativeDropdowns.forEach((item) => closeNativeDropdown(item));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') dropdowns.forEach((item) => {
      if (!item.menu.hidden) closeDropdown(item, true);
    });
    if (event.key === 'Escape') nativeDropdowns.forEach((item) => {
      if (!item.menu.hidden) closeNativeDropdown(item, true);
    });
  });
})();
