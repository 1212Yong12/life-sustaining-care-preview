(() => {
  const form = document.getElementById('search-form');
  const tableBody = document.getElementById('admin-rows');
  const listCount = document.getElementById('list-count');

  if (!form || !tableBody || !listCount) return;

  const rows = Array.from(tableBody.querySelectorAll(':scope > tr'));
  const originalCount = listCount.textContent;
  const normalize = (value) => value.trim().toLocaleLowerCase('ko-KR');
  const getValue = (name) => form.elements.namedItem(name)?.value ?? '';

  const filters = [
    { name: 'openYear', column: 2, exact: true },
    { name: 'classification', column: 3 },
    { name: 'courseName', column: 4 },
    { name: 'target', column: 6, exact: true },
    { name: 'use', column: 7, exact: true },
    { name: 'courseList', column: 4 }
  ];

  const removeEmptyRow = () => {
    tableBody.querySelector('.course-search-empty')?.remove();
  };

  const applyFilters = () => {
    removeEmptyRow();

    const activeFilters = filters
      .map((filter) => ({ ...filter, value: normalize(getValue(filter.name)) }))
      .filter((filter) => filter.value && filter.value !== '전체');

    let visibleCount = 0;

    rows.forEach((row) => {
      const isMatch = activeFilters.every(({ column, exact, value }) => {
        const cellValue = normalize(row.cells[column]?.textContent ?? '');
        return exact ? cellValue === value : cellValue.includes(value);
      });

      row.hidden = !isMatch;
      if (isMatch) visibleCount += 1;
    });

    if (!activeFilters.length) {
      listCount.textContent = originalCount;
      return;
    }

    listCount.textContent = `검색 결과 ${visibleCount}건`;

    if (!visibleCount) {
      const emptyRow = document.createElement('tr');
      emptyRow.className = 'course-search-empty';
      emptyRow.innerHTML = '<td colspan="12" class="table-align-center" data-label="">검색 결과가 없습니다.</td>';
      tableBody.append(emptyRow);
    }
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    applyFilters();
  });

  form.addEventListener('reset', () => {
    window.setTimeout(applyFilters, 0);
  });

})();
