/* Information/education table policy: no horizontal table scrolling at <760px.
 * Enhance the original table; never clone links, controls, forms or their handlers.
 */
(() => {
  const cleanText = element => {
    const copy = element.cloneNode(true);
    copy.querySelectorAll('br').forEach(br => br.replaceWith(' '));
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };
  let tableSequence = 0;
  const tableIds = new WeakMap();

  // Expand spans into a logical grid, so later rows keep their original columns.
  const makeGrid = rows => {
    const grid = [], positions = new Map();
    [...rows].forEach((row, y) => {
      grid[y] ||= [];
      let x = 0;
      [...row.cells].forEach(cell => {
        while (grid[y][x]) x++;
        const height = cell.rowSpan === 0 ? rows.length - y : cell.rowSpan;
        positions.set(cell, {x, y, width: cell.colSpan});
        for (let dy = 0; dy < height; dy++) {
          grid[y + dy] ||= [];
          for (let dx = 0; dx < cell.colSpan; dx++) grid[y + dy][x + dx] = cell;
        }
        x += cell.colSpan;
      });
    });
    return {grid, positions, width: Math.max(0, ...grid.map(row => row.length))};
  };

  const enhance = table => {
    if (!table.isConnected || table.closest('table') !== table) return;
    // The calendar is an actual seven-day grid, already sized to the viewport.
    if (table.matches('.calendar-table, [data-mobile-table="calendar"]')) {
      table.dataset.mobileTable = 'calendar';
      return;
    }
    if (!tableIds.has(table)) tableIds.set(table, 'portal-table-' + ++tableSequence);
    const prefix = tableIds.get(table);
    const header = makeGrid(table.tHead?.rows || []);
    const bodies = [...table.tBodies].map(body => ({body, ...makeGrid(body.rows)}));
    const columnCount = Math.max(header.width, ...bodies.map(body => body.width), 0);
    const requestedMode = table.dataset.mobileTable;
    const cards = requestedMode === 'cards' || (requestedMode !== 'fit' &&
      (columnCount > 3 || table.matches('.signup-policy-table, .popup-privacy-table, .directive-privacy-table, .agency-table')));
    table.classList.add('portal-responsive-table');
    table.classList.toggle('portal-table-cards', cards);
    table.classList.toggle('portal-table-fit', !cards);
    table.setAttribute('role', 'table');
    table.dataset.mobileColumns = columnCount;
    const wrapper = table.parentElement;
    if (!wrapper.matches('body, main, article, section, form, td, th')) wrapper.classList.add('portal-table-container');

    const headers = [...(table.tHead?.querySelectorAll('th, td') || [])];
    headers.forEach((cell, index) => {
      if (!cell.id) cell.id = prefix + '-heading-' + index;
      cell.setAttribute('role', 'columnheader');
      if (cell.tagName === 'TH' && !cell.hasAttribute('scope')) cell.scope = 'col';
    });
    table.tHead?.setAttribute('role', 'rowgroup');
    [...(table.tHead?.rows || [])].forEach(row => row.setAttribute('role', 'row'));
    const columnHeaders = Array.from({length: columnCount}, (_, x) =>
      [...new Set(header.grid.map(row => row[x]).filter(Boolean))]);
    const columnLabels = columnHeaders.map(cells => [...new Set(cells.map(cleanText).filter(Boolean))].join(' / '));
    // Semantic alignment hook for the education-only guide. Use the leaf header
    // and logical columns, not DOM cell indexes (which shift with row/col spans).
    const isCourseName = cell => !!cell && /^(?:교육)?과정명$/.test(cleanText(cell).replace(/\s+/g, ''));
    const courseColumns = columnHeaders.map(cells => isCourseName(cells[cells.length - 1]));
    const coversCourseColumns = (x, width) => courseColumns.slice(x, x + width).length === width &&
      courseColumns.slice(x, x + width).every(Boolean);
    headers.forEach(cell => cell.classList.toggle('portal-table-course-name', isCourseName(cell)));

    bodies.forEach(({body, grid, positions}, bodyIndex) => {
      body.setAttribute('role', 'rowgroup');
      [...body.rows].forEach((row, y) => {
        row.setAttribute('role', 'row');
        const logicalCells = [...new Set((grid[y] || []).filter(Boolean))];
        const rowHeaders = logicalCells.filter(cell => cell.tagName === 'TH');
        rowHeaders.forEach((cell, index) => {
          if (!cell.id) cell.id = prefix + '-row-' + bodyIndex + '-' + y + '-' + index;
          cell.setAttribute('role', 'rowheader');
          if (!cell.hasAttribute('scope')) cell.scope = cell.rowSpan > 1 ? 'rowgroup' : 'row';
        });
        const carried = logicalCells.filter(cell => cell.parentElement !== row);
        const context = carried.map(cell => {
          const label = columnLabels[positions.get(cell).x];
          const value = cleanText(cell);
          return cell.tagName !== 'TH' && label && label !== '구분' ? label + ': ' + value : value;
        }).filter(Boolean).join(' · ');
        row.dataset.mobileContext = context;
        const fullRow = row.cells.length === 1 && row.cells[0].colSpan >= columnCount;
        row.classList.toggle('portal-table-message-row', fullRow);
        let titleUsed = false;
        [...row.cells].forEach(cell => {
          const {x, width} = positions.get(cell);
          // A single-column course table contains ordinary course data too;
          // exclude only messages merged across multiple logical columns.
          cell.classList.toggle('portal-table-course-name', (!fullRow || width === 1) && coversCourseColumns(x, width));
          const relatedHeaders = [...new Set(columnHeaders.slice(x, x + width).flat())];
          const label = [...new Set(columnLabels.slice(x, x + width).filter(Boolean))].join(' / ');
          cell.dataset.mobileLabel = fullRow || cell.tagName === 'TH' ? '' : label;
          if (cell.tagName === 'TD') {
            cell.setAttribute('role', 'cell');
            if (!cell.hasAttribute('headers') || cell.dataset.portalHeaders === 'true') {
              const ids = [...relatedHeaders, ...rowHeaders].filter(header => header !== cell).map(header => header.id);
              if (ids.length) { cell.setAttribute('headers', [...new Set(ids)].join(' ')); cell.dataset.portalHeaders = 'true'; }
            }
          }
          const title = !titleUsed && /^(?:과정명|제목|기관명|시험지명|설문명)$/.test(label);
          if (title) titleUsed = true;
          cell.classList.toggle('portal-table-card-title', title);
          const wide = title || fullRow || width > 1 || cell.tagName === 'TH' || /주소|비고|내용|목적|항목|사유|주제|담당업무|신청기간|학습일시/.test(label) ||
            !!cell.querySelector('input, select, textarea');
          cell.classList.toggle('portal-table-wide-cell', wide);
        });
      });
    });
    const footer = makeGrid(table.tFoot?.rows || []);
    [...(table.tFoot?.rows || [])].forEach(row => {
      [...row.cells].forEach(cell => {
        cell.dataset.mobileLabel = '';
        const {x, width} = footer.positions.get(cell);
        cell.classList.toggle('portal-table-course-name', (width === 1 || width < columnCount) && coversCourseColumns(x, width));
      });
    });
  };

  const init = () => {
    document.querySelectorAll('table').forEach(enhance);
    // Filtering, pagination and newly opened/injected dialogs share the same policy.
    const queued = new Set();
    let scheduled = false;
    const queue = table => {
      if (table) queued.add(table);
      if (scheduled) return;
      scheduled = true;
      queueMicrotask(() => {
        scheduled = false;
        queued.forEach(enhance);
        queued.clear();
      });
    };
    new MutationObserver(records => {
      records.forEach(record => {
        const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
        queue(target?.closest('table'));
        record.addedNodes.forEach(node => {
          if (node.nodeType !== 1) return;
          if (node.matches('table')) queue(node);
          node.querySelectorAll('table').forEach(queue);
        });
      });
    }).observe(document.body, {childList: true, subtree: true, characterData: true});
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
  else init();
})();
