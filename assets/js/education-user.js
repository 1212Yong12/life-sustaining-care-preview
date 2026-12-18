(() => {
  document.querySelectorAll('[data-user-filter]').forEach((form) => {
    const status = form.parentElement?.querySelector('[data-filter-status]');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (status) status.textContent = '입력한 조건으로 목록을 조회했습니다.';
      form.parentElement?.querySelector('.result-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    form.addEventListener('reset', () => {
      window.requestAnimationFrame(() => {
        if (status) status.textContent = '검색 조건을 초기화했습니다.';
      });
    });
  });

  document.querySelectorAll('[data-character-field]').forEach((field) => {
    const counter = document.querySelector(`[data-character-count="${field.id}"]`);
    const update = () => {
      if (counter) counter.textContent = `${field.value.length.toLocaleString('ko-KR')} / ${(field.maxLength || 2000).toLocaleString('ko-KR')}`;
    };
    field.addEventListener('input', update);
    update();
  });

  document.querySelectorAll('[data-user-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const status = form.querySelector('[data-form-status]');
      if (status) status.textContent = '입력 내용이 등록되었습니다.';
    });
  });
})();
