/* The design supplies one static fixture, not a period-by-period data source. */
(() => {
  const form = document.querySelector('[data-implementation-filter]');
  if (!form) return;
  const status = document.querySelector('[data-implementation-status]');
  form.addEventListener('submit', event => {
    event.preventDefault();
    status.hidden = false;
    status.textContent = '현재 표는 Figma 시안의 예시 데이터입니다. 선택하신 기간의 통계 조회와 그래프는 실제 데이터 연동 후 제공됩니다.';
  });
})();
