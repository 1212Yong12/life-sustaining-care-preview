/* Publishing-only result screens. Real identity, expiry tokens and record APIs are not connected. */
(() => {
  'use strict';
  if (!document.body.classList.contains('record-result-page')) return;
  const form = document.querySelector('[data-result-check]');
  const status = document.querySelector('[data-result-status]');
  const say = message => {
    if (!status) return;
    status.textContent = message;
    status.scrollIntoView({block: 'nearest', behavior: 'auto'});
  };
  const name = document.getElementById('result-name');
  const birth = document.getElementById('result-birth');
  document.querySelector('[data-result-sample]')?.addEventListener('click', () => {
    if (!name || !birth) return;
    name.value = '시연용 이름';
    birth.value = '000000';
    name.setCustomValidity('');
    birth.setCustomValidity('');
    say('시연용 값을 채웠습니다. 확인을 누르면 승인 예시 화면으로 이동하며, 실제 본인확인은 실행되지 않습니다.');
  });
  for (const input of [name, birth]) input?.addEventListener('input', () => input.setCustomValidity(''));
  form?.addEventListener('submit', event => {
    event.preventDefault();
    name.setCustomValidity(name.value.trim() ? '' : '신청인 성명을 입력해 주세요.');
    birth.setCustomValidity(/^[0-9]{6}$/.test(birth.value) ? '' : '앞 6자리를 숫자로 입력해 주세요. 뒤 7자리는 입력하지 않습니다.');
    if (!form.reportValidity()) return;
    // This is only a local design preview; entered personal data is never compared or transmitted.
    clearFields();
    location.href = 'information-popup-record-result-approved.html';
  });
  document.querySelectorAll('[data-result-unavailable]').forEach(button => {
    button.addEventListener('click', () => {
      say(`${button.dataset.resultUnavailable} 원문은 연결되어 있지 않습니다. 현재 화면은 디자인 시연용이며 실제 신청서나 환자 기록을 열람하지 않습니다.`);
    });
  });
  document.querySelectorAll('[data-result-close]').forEach(button => {
    button.addEventListener('click', () => {
      clearFields();
      window.close();
      say('창이 닫히지 않으면 브라우저 탭을 닫아 주세요.');
    });
  });
  function clearFields() {
    form?.reset();
    for (const input of [name, birth]) {
      if (!input) continue;
      input.value = '';
      input.setCustomValidity('');
    }
  }
  window.addEventListener('pagehide', clearFields);
  window.addEventListener('pageshow', event => {
    if (event.persisted) { clearFields(); say('개인정보 보호를 위해 이전 입력값을 지웠습니다.'); }
  });
})();
