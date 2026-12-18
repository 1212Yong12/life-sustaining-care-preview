(() => {
  const newsTabs = Array.from(document.querySelectorAll('.news-tab'));
  const newsMore = document.querySelector('[data-news-more]');

  newsTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      newsTabs.forEach((item) => {
        item.classList.toggle('is-active', item === tab);
        item.setAttribute('aria-selected', String(item === tab));
        item.tabIndex = item === tab ? 0 : -1;
      });
      document.querySelectorAll('.news-panel').forEach((panel) => {
        const selected = panel.id === tab.dataset.tab;
        panel.classList.toggle('is-active', selected);
        panel.hidden = !selected;
      });
      if (newsMore) {
        newsMore.href = tab.dataset.tab === 'material-panel' ? 'education-support-material.html' : 'education-support-notice.html';
        newsMore.setAttribute('aria-label', `${tab.textContent.trim()} 더보기`);
      }
    });

    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const nextTab = newsTabs[(index + direction + newsTabs.length) % newsTabs.length];
      nextTab.click();
      nextTab.focus();
    });
  });

  const calendar = document.querySelector('[data-main-calendar]');

  if (calendar) {
    const yearLabel = calendar.querySelector('[data-calendar-year-label]');
    const monthLabel = calendar.querySelector('[data-calendar-month-label]');
    const sectionTitle = document.querySelector('[data-calendar-section-title]');
    const viewport = calendar.querySelector('.calendar-table-wrap');
    const status = calendar.querySelector('[data-calendar-status]');
    const yearToggle = calendar.querySelector('[data-calendar-year-toggle]');
    const monthToggle = calendar.querySelector('[data-calendar-month-toggle]');
    const yearList = calendar.querySelector('[data-calendar-year-list]');
    const monthList = calendar.querySelector('[data-calendar-month-list]');
    const eventDates = new Set(['2026-08-04']);
    let viewYear = Number(calendar.dataset.year);
    let viewMonth = Number(calendar.dataset.month);
    let selectedDate = calendar.dataset.selectedDate;

    const pad = (value) => String(value).padStart(2, '0');
    const toKey = (year, month, day) => `${year}-${pad(month + 1)}-${pad(day)}`;

    const closeCalendarSelects = (except) => {
      [[yearToggle, yearList], [monthToggle, monthList]].forEach(([toggle, list]) => {
        if (list !== except) {
          list.hidden = true;
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    };

    const syncOptions = () => {
      if (!yearList.querySelector(`[data-calendar-year="${viewYear}"]`)) {
        yearList.innerHTML = Array.from({length:7}, (_, index) => {
          const year = viewYear - 3 + index;
          return `<li role="none"><button type="button" role="option" data-calendar-year="${year}">${year}년</button></li>`;
        }).join('');
      }
      calendar.querySelectorAll('[data-calendar-year]').forEach((option) => {
        const active = Number(option.dataset.calendarYear) === viewYear;
        option.classList.toggle('is-active', active);
        option.setAttribute('aria-selected', String(active));
      });
      calendar.querySelectorAll('[data-calendar-month]').forEach((option) => {
        const active = Number(option.dataset.calendarMonth) === viewMonth;
        option.classList.toggle('is-active', active);
        option.setAttribute('aria-selected', String(active));
      });
    };

    const syncVisibleMonth = (monthIndex) => {
      viewYear = Math.floor(monthIndex / 12);
      viewMonth = monthIndex - viewYear * 12;
      const monthText = `${pad(viewMonth + 1)}월`;
      yearLabel.textContent = `${viewYear}년`;
      monthLabel.textContent = monthText;
      if (sectionTitle) sectionTitle.textContent = `${viewYear}년 ${viewMonth + 1}월 교육일정`;
      calendar.dataset.year = String(viewYear);
      calendar.dataset.month = String(viewMonth);
      syncOptions();
    };

    const createMonth = (monthIndex) => {
      const year = Math.floor(monthIndex / 12);
      const month = monthIndex - year * 12;
      const firstDay = new Date(year, month, 1).getDay();
      const today = new Date();
      const cells = [];

      for (let index = 0; index < 42; index += 1) {
        const date = new Date(year, month, index - firstDay + 1);
        const day = date.getDate();
        const adjacentClass = date.getMonth() === month ? '' : (index < firstDay ? 'old' : 'new');
        const dateKey = toKey(date.getFullYear(), date.getMonth(), day);
        const classes = [adjacentClass];
        const isEvent = !adjacentClass && eventDates.has(dateKey);
        const isSelected = !adjacentClass && dateKey === selectedDate;
        const isToday = !adjacentClass && year === today.getFullYear() && month === today.getMonth() && day === today.getDate();
        if (isEvent) classes.push('day-event');
        if (isSelected) classes.push('is-selected');
        if (isToday) classes.push('is-today');

        const disabled = adjacentClass ? ' disabled' : '';
        const pressed = isSelected ? ' aria-pressed="true"' : '';
        const current = isToday ? ' aria-current="date"' : '';
        const eventLabel = ` aria-label="${date.getFullYear()}년 ${date.getMonth() + 1}월 ${day}일${isEvent ? ' 일정 있음' : ''}"`;
        const eventText = isEvent ? '<small>이벤트</small>' : '';
        cells.push(`<td class="${classes.filter(Boolean).join(' ')}"><button type="button" data-calendar-date="${dateKey}"${disabled}${pressed}${current}${eventLabel}><span>${day}</span>${eventText}</button></td>`);
      }

      const rows = [];
      for (let row = 0; row < 6; row += 1) rows.push(`<tr>${cells.slice(row * 7, row * 7 + 7).join('')}</tr>`);
      const panel = document.createElement('div');
      const captionText = `${year}년 ${pad(month + 1)}월`;
      panel.className = 'calendar-month';
      panel.dataset.calendarPanel = String(monthIndex);
      panel.innerHTML = `<table class="calendar-table"><caption class="sr-only">${captionText} 교육 일정</caption><tbody>${rows.join('')}</tbody></table>`;
      return panel;
    };

    const goToMonth = (monthIndex) => {
      closeCalendarSelects();
      // A single month stays fully visible; only explicit controls change it.
      viewport.replaceChildren(createMonth(monthIndex));
      syncVisibleMonth(monthIndex);
    };

    const changeMonth = (amount) => goToMonth(viewYear * 12 + viewMonth + amount);

    const selectDate = (dateKey) => {
      selectedDate = dateKey;
      calendar.dataset.selectedDate = selectedDate;
      viewport.querySelectorAll('td.is-selected').forEach(cell => {
        cell.classList.remove('is-selected');
        cell.querySelector('button').removeAttribute('aria-pressed');
      });
      const button = viewport.querySelector(`[data-calendar-date="${selectedDate}"]:not(:disabled)`);
      button?.closest('td').classList.add('is-selected');
      button?.setAttribute('aria-pressed', 'true');
      status.textContent = `${selectedDate} 날짜를 선택했습니다.`;
    };

    const toggleSelect = (toggle, list) => {
      const willOpen = list.hidden;
      closeCalendarSelects(willOpen ? list : null);
      list.hidden = !willOpen;
      toggle.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) list.querySelector('.is-active')?.focus();
    };

    calendar.querySelector('[data-calendar-prev]')?.addEventListener('click', () => changeMonth(-1));
    calendar.querySelector('[data-calendar-next]')?.addEventListener('click', () => changeMonth(1));
    yearToggle?.addEventListener('click', () => toggleSelect(yearToggle, yearList));
    monthToggle?.addEventListener('click', () => toggleSelect(monthToggle, monthList));

    yearList?.addEventListener('click', (event) => {
      const option = event.target.closest('[data-calendar-year]');
      if (!option) return;
      goToMonth(Number(option.dataset.calendarYear) * 12 + viewMonth);
      yearToggle.focus();
    });

    monthList?.addEventListener('click', (event) => {
      const option = event.target.closest('[data-calendar-month]');
      if (!option) return;
      goToMonth(viewYear * 12 + Number(option.dataset.calendarMonth));
      monthToggle.focus();
    });

    viewport.addEventListener('click', (event) => {
      const button = event.target.closest('[data-calendar-date]:not(:disabled)');
      if (!button) return;
      selectDate(button.dataset.calendarDate);
    });

    viewport.addEventListener('keydown', (event) => {
      if (event.target !== viewport || !['PageUp', 'PageDown'].includes(event.key)) return;
      event.preventDefault();
      changeMonth(event.key === 'PageUp' ? -1 : 1);
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('.calendar-drop-down')) closeCalendarSelects();
    });

    calendar.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeCalendarSelects();
        yearToggle?.focus();
      }
    });

    goToMonth(viewYear * 12 + viewMonth);
  }

  const topAlert = document.getElementById('education-top-alert');
  const topAlertClose = document.querySelector('.education-top-alert__close');
  const noticePopup = document.getElementById('education-notice-popup');
  const noticeClose = noticePopup?.querySelector('[data-notice-close]');
  const noticeDismissToday = noticePopup?.querySelector('[data-notice-dismiss-today]');
  const params = new URLSearchParams(window.location.search);
  const todayKey = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  };

  const openTopAlert = () => {
    if (!topAlert || !topAlertClose) return;
    topAlert.hidden = false;
    topAlertClose.textContent = '닫기';
    topAlertClose.setAttribute('aria-expanded', 'true');
  };

  const closeTopAlert = () => {
    if (!topAlert || !topAlertClose) return;
    topAlert.hidden = true;
    topAlertClose.textContent = '열기';
    topAlertClose.setAttribute('aria-expanded', 'false');
  };

  const cardsContainer = noticePopup?.querySelector('.education-notice-popup__cards');
  const cards = [...(cardsContainer?.children || [])];
  const dotsContainer = noticePopup?.querySelector('.education-popup-carousel__dots');
  const playback = noticePopup?.querySelector('[data-notice-play]');
  const status = noticePopup?.querySelector('[data-notice-status]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeCard = 0;
  let paused = reducedMotion.matches;
  let timer = null;
  let scrollTimer = null;
  let returnFocus = null;
  const dots = cards.map((card, index) => {
    card.id = `education-notice-card-${index + 1}`;
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', `공지 ${index + 1} / ${cards.length}`);
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `${index + 1}번 팝업 보기`);
    dot.setAttribute('aria-controls', card.id);
    dot.addEventListener('click', () => { showCard(index, true); scheduleAutoPlay(); });
    dotsContainer?.append(dot);
    return dot;
  });
  if (noticePopup) noticePopup.querySelector('[data-notice-count]').textContent = `팝업건수 : 총 ${cards.length}건`;
  const showCard = (index, announce = false) => {
    if (!cards.length) return;
    activeCard = (index + cards.length) % cards.length;
    // All three samples remain visible on wide screens; narrower screens scroll
    // the same track. Navigation brings the selected notice to its first slot.
    [...cards.slice(activeCard), ...cards.slice(0, activeCard)].forEach(card => cardsContainer.append(card));
    cardsContainer.scrollLeft = 0;
    dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === activeCard)));
    if (announce && status) status.textContent = `${cards.length}개 중 ${activeCard + 1}번 공지`;
  };
  const stopAutoPlay = () => { window.clearInterval(timer); timer = null; };
  const scheduleAutoPlay = () => {
    stopAutoPlay();
    if (!noticePopup?.open || paused || document.hidden || cardsContainer.matches(':hover') || cards.length < 2) return;
    timer = window.setInterval(() => showCard(activeCard + 1), 5000);
  };
  const syncScrolledCard = () => {
    window.clearTimeout(scrollTimer);
    if (!noticePopup?.open || !cards.length) return;
    const leadingEdge = cardsContainer.getBoundingClientRect().left;
    const nearest = cards.reduce((best, card) =>
      Math.abs(card.getBoundingClientRect().left - leadingEdge) < Math.abs(best.getBoundingClientRect().left - leadingEdge) ? card : best
    );
    const index = cards.indexOf(nearest);
    if (index !== activeCard) {
      activeCard = index;
      dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === activeCard)));
      if (status) status.textContent = `${cards.length}개 중 ${activeCard + 1}번 공지`;
    }
    scheduleAutoPlay();
  };
  const updatePlayback = () => {
    if (!playback) return;
    playback.setAttribute('aria-label', paused ? '팝업 자동 이동 시작' : '팝업 자동 이동 정지');
    playback.querySelector('img').hidden = paused;
    playback.querySelector('span').hidden = !paused;
    scheduleAutoPlay();
  };
  showCard(0);
  updatePlayback();

  const openNoticePopup = () => {
    if (!noticePopup || noticePopup.open) return;
    returnFocus = document.activeElement;
    noticePopup.showModal();
    document.body.classList.add('has-education-popup');
    noticePopup.scrollTop = 0;
    noticeClose?.focus({preventScroll: true});
    scheduleAutoPlay();
  };

  const closeNoticePopup = () => {
    if (!noticePopup?.open) return;
    stopAutoPlay();
    window.clearTimeout(scrollTimer);
    noticePopup.close();
  };
  noticePopup?.addEventListener('close', () => {
    if (noticePopup.open) return;
    stopAutoPlay();
    document.body.classList.remove('has-education-popup');
    const target = [returnFocus, topAlertClose, document.querySelector('.all-menu-button')].find(node =>
      node?.isConnected && node !== document.body && !node.disabled && node.getClientRects().length > 0
    );
    target?.focus({preventScroll: true});
  });

  topAlertClose?.addEventListener('click', () => topAlert.hidden ? openTopAlert() : closeTopAlert());
  noticeClose?.addEventListener('click', closeNoticePopup);
  noticeDismissToday?.addEventListener('click', () => {
    try {
      window.localStorage.setItem('educationNoticePopupDismissed', todayKey());
    } catch (error) {
      // 저장소 사용이 제한된 환경에서도 닫기 동작은 유지한다.
    }
    closeNoticePopup();
  });

  noticePopup?.addEventListener('cancel', event => { event.preventDefault(); closeNoticePopup(); });
  noticePopup?.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...noticePopup.querySelectorAll('button:not([disabled]), a[href]')].filter(node => node.getClientRects().length);
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  });
  noticePopup?.querySelector('[data-notice-prev]')?.addEventListener('click', () => { showCard(activeCard - 1, true); scheduleAutoPlay(); });
  noticePopup?.querySelector('[data-notice-next]')?.addEventListener('click', () => { showCard(activeCard + 1, true); scheduleAutoPlay(); });
  playback?.addEventListener('click', () => { paused = !paused; updatePlayback(); });
  cardsContainer?.addEventListener('pointerenter', stopAutoPlay);
  cardsContainer?.addEventListener('pointerleave', scheduleAutoPlay);
  cardsContainer?.addEventListener('scroll', () => {
    stopAutoPlay();
    window.clearTimeout(scrollTimer);
    // Fallback for browsers without scrollend; update only after scrolling settles.
    scrollTimer = window.setTimeout(syncScrolledCard, 150);
  }, {passive: true});
  cardsContainer?.addEventListener('scrollend', syncScrolledCard);
  document.addEventListener('visibilitychange', scheduleAutoPlay);
  window.addEventListener('pagehide', () => { stopAutoPlay(); window.clearTimeout(scrollTimer); });
  reducedMotion.addEventListener('change', () => { paused = reducedMotion.matches; updatePlayback(); });

  const shouldOpenTopAlert = params.get('topPopup') === 'open' || window.location.hash === '#top-popup';
  const shouldOpenNotice = params.get('noticePopup') === 'open' || window.location.hash === '#notice-popup';

  if (shouldOpenTopAlert) openTopAlert();
  if (shouldOpenNotice) {
    let dismissedToday = false;
    try {
      dismissedToday = window.localStorage.getItem('educationNoticePopupDismissed') === todayKey();
    } catch (error) {
      dismissedToday = false;
    }
    if (!dismissedToday || params.get('noticePopup') === 'open') openNoticePopup();
  }

  window.educationPortalPopups = {
    openNotice: openNoticePopup,
    closeNotice: closeNoticePopup,
    openTopAlert,
    closeTopAlert,
  };
})();
