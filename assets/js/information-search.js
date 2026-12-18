(() => {
  const tabs = [...document.querySelectorAll('.search-tabs button')];
  const sections = [...document.querySelectorAll('[data-section]')];

  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(item => {
      item.classList.remove('is-active');
      item.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('is-active');
    tab.setAttribute('aria-selected', 'true');
    const category = tab.dataset.category;
    sections.forEach(section => {
      section.hidden = category !== 'all' && section.dataset.section !== category;
    });
  }));

  document.querySelectorAll('.filter-options button, .period-tabs button').forEach(button => {
    button.addEventListener('click', () => {
      const group = button.closest('.filter-options') || button.closest('.period-tabs');
      group.querySelectorAll('button').forEach(item => item.classList.remove('is-active'));
      button.classList.add('is-active');
    });
  });

  const recentTags = document.querySelector('.recent-tags');
  const recentEmpty = document.querySelector('.recent-empty');
  const updateRecentState = () => {
    const empty = !recentTags?.querySelector('button');
    if (recentEmpty) recentEmpty.hidden = !empty;
  };

  document.querySelectorAll('.recent-tags button').forEach(button => {
    button.addEventListener('click', () => {
      button.remove();
      updateRecentState();
    });
  });

  document.querySelector('.clear-history')?.addEventListener('click', () => {
    recentTags?.replaceChildren();
    updateRecentState();
  });

  const searchForms = [...document.querySelectorAll('[role="search"]')];
  const syncKeyword = value => {
    searchForms.forEach(form => {
      const input = form.querySelector('input');
      if (input) input.value = value;
    });
    document.querySelectorAll('[data-keyword]').forEach(node => {
      node.textContent = value;
    });
  };
  const initialKeyword = new URLSearchParams(window.location.search).get('q')?.trim();
  if (initialKeyword) syncKeyword(initialKeyword);

  searchForms.forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const input = form.querySelector('input');
      if (input?.value.trim()) {
        syncKeyword(input.value.trim());
      }
    });
  });

  const fileButtons = [...document.querySelectorAll('.search-result footer button')]
    .filter(button => button.textContent.includes('파일목록보기'));

  if (!fileButtons.length) return;

  const popover = document.createElement('aside');
  popover.id = 'file-list-popover';
  popover.className = 'file-list-popover';
  popover.setAttribute('role', 'dialog');
  popover.setAttribute('aria-modal', 'false');
  popover.setAttribute('aria-label', '첨부파일 목록');
  popover.hidden = true;
  popover.innerHTML = `
    <div class="file-list-popover__header">
      <strong>파일목록보기</strong>
      <button class="file-list-popover__close" type="button" aria-label="파일 목록 닫기">
        <img src="assets/images/admin/modal/close.svg" alt="">
      </button>
    </div>
    <a class="file-list-popover__item" href="#" download>
      <img src="assets/images/classroom/attachment.svg" alt="">
      <span>[보건복지부 공고 제2023-507호] 2023년 제4차 사전연명의료의향서 등록기관 지정 신청 안내 (1)</span>
    </a>`;
  document.body.append(popover);

  let activeButton = null;

  const closePopover = (restoreFocus = false) => {
    if (!activeButton) return;
    const previous = activeButton;
    previous.classList.remove('is-open');
    previous.setAttribute('aria-expanded', 'false');
    activeButton = null;
    popover.hidden = true;
    if (restoreFocus) previous.focus();
  };

  const positionPopover = button => {
    const rect = button.getBoundingClientRect();
    const width = Math.min(360, window.innerWidth - 32);
    const left = Math.max(16, Math.min(rect.right - width, window.innerWidth - width - 16));
    popover.style.width = `${width}px`;
    popover.style.left = `${left + window.scrollX}px`;
    popover.style.top = `${rect.bottom + window.scrollY + 8}px`;
  };

  fileButtons.forEach(button => {
    button.classList.add('file-list-button');
    button.textContent = '파일목록보기';
    button.setAttribute('aria-controls', popover.id);
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', event => {
      event.stopPropagation();
      if (activeButton === button) {
        closePopover();
        return;
      }
      closePopover();
      activeButton = button;
      button.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
      popover.hidden = false;
      positionPopover(button);
    });
  });

  popover.querySelector('.file-list-popover__close')?.addEventListener('click', () => closePopover(true));
  popover.addEventListener('click', event => event.stopPropagation());
  document.addEventListener('click', () => closePopover());
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closePopover(true);
  });
  window.addEventListener('resize', () => activeButton && positionPopover(activeButton));
})();
