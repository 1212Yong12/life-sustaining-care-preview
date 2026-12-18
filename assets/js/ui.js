/**
 * Publishing-only UI interactions.
 * Business state, search, paging, validation, and data mutation belong to development.
 */
(() => {
  const body = document.body;

  const openModal = (id) => {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.hidden = false;
    modal.classList.add('is-open');
    body.classList.add('is-modal-open');
  };

  const closeModal = (modal) => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.hidden = true;
    if (!document.querySelector('.nlmp-modal.is-open')) {
      body.classList.remove('is-modal-open');
    }
  };

  const closeProfileMenu = () => {
    const trigger = document.querySelector('[aria-controls="profile-menu"]');
    const menu = document.getElementById('profile-menu');
    if (!trigger || !menu) return;
    trigger.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
  };

  document.addEventListener('click', (event) => {
    const profileTrigger = event.target.closest('[aria-controls="profile-menu"]');
    if (profileTrigger) {
      const menu = document.getElementById('profile-menu');
      const expanded = profileTrigger.getAttribute('aria-expanded') === 'true';
      profileTrigger.setAttribute('aria-expanded', String(!expanded));
      if (menu) menu.hidden = expanded;
      return;
    }

    if (!event.target.closest('.profile-menu')) closeProfileMenu();

    const modalOpen = event.target.closest('[data-modal-open]');
    if (modalOpen) {
      event.preventDefault();
      openModal(modalOpen.dataset.modalOpen);
      return;
    }

    const modalClose = event.target.closest('[data-modal-close]');
    if (modalClose) {
      event.preventDefault();
      closeModal(modalClose.closest('.nlmp-modal'));
      return;
    }

    const mobileMenu = event.target.closest('.mobile-menu, .menu-toggle');
    if (mobileMenu) {
      const targetId = mobileMenu.getAttribute('aria-controls');
      const target = targetId ? document.getElementById(targetId) : null;
      const expanded = mobileMenu.getAttribute('aria-expanded') === 'true';
      mobileMenu.setAttribute('aria-expanded', String(!expanded));
      target?.classList.toggle('is-open', !expanded);
      return;
    }

    const treeToggle = event.target.closest('.menu-tree-toggle');
    if (treeToggle) {
      const branch = treeToggle.closest('.menu-tree-branch');
      const expanded = treeToggle.getAttribute('aria-expanded') === 'true';
      treeToggle.setAttribute('aria-expanded', String(!expanded));
      branch?.classList.toggle('is-open', !expanded);
      branch?.querySelector('.menu-tree-children')?.setAttribute('aria-hidden', String(expanded));
      const folderIcon = treeToggle.querySelector('.folder-icon');
      if (folderIcon) folderIcon.src = `assets/images/admin/system/folder_${expanded ? 'close' : 'open'}.svg`;
      return;
    }

    const treeExpandAll = event.target.closest('[data-tree-expand-all]');
    const treeCollapseAll = event.target.closest('[data-tree-collapse-all]');
    if (treeExpandAll || treeCollapseAll) {
      const expanded = Boolean(treeExpandAll);
      document.querySelectorAll('.role-menu-workspace .menu-tree-branch').forEach((branch) => {
        const toggle = branch.querySelector('.menu-tree-toggle');
        const children = branch.querySelector('.menu-tree-children');
        const folderIcon = branch.querySelector('.folder-icon');
        branch.classList.toggle('is-open', expanded);
        toggle?.setAttribute('aria-expanded', String(expanded));
        children?.setAttribute('aria-hidden', String(!expanded));
        if (folderIcon) folderIcon.src = `assets/images/admin/system/folder_${expanded ? 'open' : 'close'}.svg`;
      });
      return;
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeModal(document.querySelector('.nlmp-modal.is-open'));
      closeProfileMenu();
    }
  });
})();

/* KRDS calendar ---------------------------------------------------------- */
(() => {
  const triggerSelector = '.krds-date-button, .popup-modal__date-control button';
  let calendar;
  let activeButton;
  let activeInput;
  let activeControl;
  let rangeInputs = [];
  let pendingDate;
  let viewDate;

  const pad = (value) => String(value).padStart(2, '0');
  const normalize = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const keyOf = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const formatDate = (date) => `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;

  function parseDate(value) {
    const parts = String(value || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
    if (!parts) return null;
    const date = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
    if (date.getFullYear() !== Number(parts[1]) || date.getMonth() !== Number(parts[2]) - 1 || date.getDate() !== Number(parts[3])) return null;
    return normalize(date);
  }

  function createCalendar() {
    const element = document.createElement('section');
    element.className = 'krds-calendar';
    element.hidden = true;
    element.setAttribute('role', 'dialog');
    element.setAttribute('aria-label', '날짜 선택');
    element.innerHTML = `
      <header class="krds-calendar__header">
        <button class="krds-calendar__nav" type="button" data-calendar-prev aria-label="이전 달"><img src="assets/images/admin/date/arrow-left.svg" alt=""></button>
        <div class="krds-calendar__selectors">
          <label class="krds-calendar__select-wrap"><span class="form-sr-only">연도</span><select class="krds-calendar__select" data-calendar-year aria-label="연도 선택"></select></label>
          <label class="krds-calendar__select-wrap"><span class="form-sr-only">월</span><select class="krds-calendar__select" data-calendar-month aria-label="월 선택"></select></label>
        </div>
        <button class="krds-calendar__nav" type="button" data-calendar-next aria-label="다음 달"><img src="assets/images/admin/date/arrow-right.svg" alt=""></button>
      </header>
      <div class="krds-calendar__body">
        <div class="krds-calendar__weekdays" aria-hidden="true"><span>일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span>토</span></div>
        <div class="krds-calendar__caption"></div>
        <div class="krds-calendar__days" role="grid" aria-label="날짜"></div>
      </div>
      <footer class="krds-calendar__footer">
        <button class="krds-calendar__today" type="button" data-calendar-today>오늘</button>
        <div class="krds-calendar__actions">
          <button class="krds-calendar__button" type="button" data-calendar-cancel>취소</button>
          <button class="krds-calendar__button krds-calendar__button--primary" type="button" data-calendar-confirm>선택</button>
        </div>
      </footer>`;
    document.body.appendChild(element);

    element.addEventListener('click', (event) => {
      event.stopPropagation();
      const day = event.target.closest('[data-calendar-date]');
      if (day) {
        const [year, month, date] = day.dataset.calendarDate.split('-').map(Number);
        pendingDate = new Date(year, month - 1, date);
        viewDate = new Date(year, month - 1, 1);
        render();
        return;
      }
      if (event.target.closest('[data-calendar-prev]')) {
        viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
        render();
        return;
      }
      if (event.target.closest('[data-calendar-next]')) {
        viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
        render();
        return;
      }
      if (event.target.closest('[data-calendar-today]')) {
        pendingDate = normalize(new Date());
        viewDate = new Date(pendingDate.getFullYear(), pendingDate.getMonth(), 1);
        render();
        return;
      }
      if (event.target.closest('[data-calendar-cancel]')) {
        closeCalendar(true);
        return;
      }
      if (event.target.closest('[data-calendar-confirm]')) confirmDate();
    });

    element.querySelector('[data-calendar-year]').addEventListener('change', (event) => {
      viewDate = new Date(Number(event.target.value), viewDate.getMonth(), 1);
      render();
    });
    element.querySelector('[data-calendar-month]').addEventListener('change', (event) => {
      viewDate = new Date(viewDate.getFullYear(), Number(event.target.value), 1);
      render();
    });
    return element;
  }

  function getRangeInputs(input) {
    const group = input.closest('.date-period-field, .popup-modal__period');
    if (!group) return [input];
    return [...group.querySelectorAll('.krds-date-input, .popup-modal__date-control input')].slice(0, 2);
  }

  function rangeDates() {
    let start = parseDate(rangeInputs[0]?.value);
    let end = parseDate(rangeInputs[1]?.value);
    if (activeInput === rangeInputs[0]) start = pendingDate;
    if (activeInput === rangeInputs[1]) end = pendingDate;
    if (start && end && start > end) [start, end] = [end, start];
    return { start, end };
  }

  function render() {
    if (!calendar || !viewDate) return;
    const yearSelect = calendar.querySelector('[data-calendar-year]');
    const monthSelect = calendar.querySelector('[data-calendar-month]');
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const selectedYear = pendingDate ? pendingDate.getFullYear() : year;
    const firstYear = Math.min(year, selectedYear) - 6;
    const lastYear = Math.max(year, selectedYear) + 6;

    yearSelect.innerHTML = '';
    for (let optionYear = lastYear; optionYear >= firstYear; optionYear -= 1) {
      const option = document.createElement('option');
      option.value = optionYear;
      option.textContent = `${optionYear}년`;
      option.selected = optionYear === year;
      yearSelect.appendChild(option);
    }
    monthSelect.innerHTML = '';
    for (let optionMonth = 0; optionMonth < 12; optionMonth += 1) {
      const option = document.createElement('option');
      option.value = optionMonth;
      option.textContent = `${optionMonth + 1}월`;
      option.selected = optionMonth === month;
      monthSelect.appendChild(option);
    }

    calendar.querySelector('.krds-calendar__caption').textContent = `${year}년 ${pad(month + 1)}월`;
    const grid = calendar.querySelector('.krds-calendar__days');
    grid.innerHTML = '';
    const firstDay = new Date(year, month, 1);
    const gridStart = new Date(year, month, 1 - firstDay.getDay());
    const todayKey = keyOf(normalize(new Date()));
    const selectedKey = pendingDate ? keyOf(pendingDate) : '';
    const { start, end } = rangeDates();

    for (let index = 0; index < 42; index += 1) {
      const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index);
      const dateKey = keyOf(date);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'krds-calendar__day';
      button.textContent = date.getDate();
      button.dataset.calendarDate = dateKey;
      button.setAttribute('role', 'gridcell');
      button.setAttribute('aria-label', `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`);
      if (date.getMonth() !== month) {
        button.classList.add('is-other-month');
        button.disabled = true;
      }
      if (dateKey === todayKey) button.classList.add('is-today');
      if (dateKey === selectedKey) {
        button.classList.add('is-selected');
        button.setAttribute('aria-selected', 'true');
      }
      if (start && end && date > start && date < end) button.classList.add('is-in-range');
      if (start && dateKey === keyOf(start)) button.classList.add('is-range-start');
      if (end && dateKey === keyOf(end)) button.classList.add('is-range-end');
      grid.appendChild(button);
    }
    requestAnimationFrame(positionCalendar);
  }

  function positionCalendar() {
    if (!calendar || calendar.hidden || !activeControl) return;
    const anchor = activeControl.getBoundingClientRect();
    const panel = calendar.getBoundingClientRect();
    const gap = 8;
    let left = Math.min(anchor.left, window.innerWidth - panel.width - 16);
    left = Math.max(16, left);
    let top = anchor.bottom + gap;
    if (top + panel.height > window.innerHeight - 16) top = Math.max(16, anchor.top - panel.height - gap);
    calendar.style.left = `${Math.round(left)}px`;
    calendar.style.top = `${Math.round(top)}px`;
  }

  function openCalendar(button) {
    const control = button.closest('.krds-date-control, .popup-modal__date-control');
    const input = control?.querySelector('input');
    if (!input || input.disabled || input.readOnly) return;
    if (!calendar) calendar = createCalendar();
    if (activeButton && activeButton !== button) closeCalendar(false);
    activeButton = button;
    activeInput = input;
    activeControl = control;
    rangeInputs = getRangeInputs(input);
    pendingDate = parseDate(input.value) || normalize(new Date());
    viewDate = new Date(pendingDate.getFullYear(), pendingDate.getMonth(), 1);
    control.classList.add('is-calendar-open');
    button.setAttribute('aria-expanded', 'true');
    calendar.hidden = false;
    render();
  }

  function closeCalendar(restoreFocus = false) {
    if (!calendar || calendar.hidden) return;
    calendar.hidden = true;
    activeControl?.classList.remove('is-calendar-open');
    activeButton?.setAttribute('aria-expanded', 'false');
    if (restoreFocus) activeButton?.focus();
    activeButton = null;
    activeInput = null;
    activeControl = null;
    rangeInputs = [];
  }

  function confirmDate() {
    if (!activeInput || !pendingDate) return;
    activeInput.value = formatDate(pendingDate);
    if (rangeInputs.length === 2) {
      const start = parseDate(rangeInputs[0].value);
      const end = parseDate(rangeInputs[1].value);
      if (start && end && start > end) {
        rangeInputs[0].value = formatDate(end);
        rangeInputs[1].value = formatDate(start);
      }
    }
    activeInput.dispatchEvent(new Event('input', { bubbles: true }));
    activeInput.dispatchEvent(new Event('change', { bubbles: true }));
    closeCalendar(true);
  }

  document.querySelectorAll(triggerSelector).forEach((button) => {
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');
  });

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest(triggerSelector);
    if (trigger) {
      event.preventDefault();
      event.stopPropagation();
      if (activeButton === trigger && calendar && !calendar.hidden) closeCalendar(true);
      else openCalendar(trigger);
      return;
    }
    if (calendar && !calendar.hidden && !event.target.closest('.krds-calendar')) closeCalendar(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && calendar && !calendar.hidden) {
      event.stopPropagation();
      closeCalendar(true);
    }
  });
  window.addEventListener('resize', positionCalendar);
  window.addEventListener('scroll', positionCalendar, true);

  if (!window.__krdsTextDropdownInitialized && !document.querySelector('script[data-krds-text-dropdown]')) {
    const dropdownScript = document.createElement('script');
    dropdownScript.src = 'assets/js/krds-text-dropdown.js?v=20260909-select-single-line1';
    dropdownScript.dataset.krdsTextDropdown = '';
    document.head.appendChild(dropdownScript);
  }
})();
