/* Publishing-only feedback. Institution/map APIs are intentionally not connected. */
(function () {
  'use strict';
  var form = document.querySelector('.advance-institutions-page .institution-search');
  if (!form) return;
  var searchStatus = document.getElementById('institution-search-status');
  var resultsStatus = document.getElementById('institution-results-status');

  function showStatus(element, message) {
    if (!element) return;
    element.hidden = false;
    element.textContent = message;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    showStatus(searchStatus, '현재 화면은 퍼블리싱 예시입니다. 실제 기관 검색은 데이터 API 연결 후 이용할 수 있습니다.');
  });

  form.addEventListener('reset', function () {
    [searchStatus, resultsStatus].forEach(function (element) {
      if (!element) return;
      element.textContent = '';
      element.hidden = true;
    });
  });

  var locationButton = form.querySelector('.institution-location');
  if (locationButton) locationButton.addEventListener('click', function () {
    showStatus(searchStatus, '내위치보기는 지도 API 연결 후 이용할 수 있습니다. 현재 위치 정보는 수집하지 않습니다.');
  });

  document.querySelectorAll('.advance-institutions-page .institution-view').forEach(function (button) {
    button.addEventListener('click', function () {
      showStatus(resultsStatus, '기관 위치는 지도 API 연결 후 표시됩니다. 현재 목록과 상세정보는 Figma 디자인의 예시입니다.');
    });
  });

  document.querySelectorAll('.advance-institutions-page .institution-pagination button:not(:disabled)').forEach(function (button) {
    button.addEventListener('click', function () {
      showStatus(resultsStatus, '페이지 번호는 Figma 디자인의 예시입니다. 실제 목록 이동은 데이터 API 연결 후 이용할 수 있습니다.');
    });
  });
})();
