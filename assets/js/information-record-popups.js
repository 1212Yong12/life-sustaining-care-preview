/* Local publishing demo only: no network, persistence, file reading or identity verification. */
(() => {
  'use strict';
  if (!document.body.classList.contains('record-popup-page')) return;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const form = $('[data-record-form]');
  const step = document.body.dataset.recordStep;
  const status = $('[data-record-status]');
  const say = message => { if (status) status.textContent = message; };
  const next = {1: 'information-popup-record-apply-02.html', 2: 'information-popup-record-view-03.html', 3: 'information-popup-attachments-04.html', 4: 'information-popup-complete-05.html'};
  const methods = {identity: 'file', family: 'file'};
  const attachments = {identity: false, family: false};
  let authState = 'pending';
  let authMethod = 'push';
  let guideViewed = false;

  function updateSubmit() {
    const submit = $('[data-record-submit]');
    if (!submit) return;
    // The Figma file-upload state keeps its primary button enabled for validation.
    submit.disabled = methods.identity === 'alternative' && authState !== 'success';
  }
  function showAuth(state) {
    authState = ['pending', 'success', 'failure'].includes(state) ? state : 'pending';
    $$('[data-auth-state]').forEach(panel => { panel.hidden = panel.dataset.authState !== authState; });
    chooseAuthMethod(authMethod);
    updateSubmit();
  }
  function chooseAuthMethod(method, focus = false) {
    authMethod = method === 'qr' ? 'qr' : 'push';
    $$('[data-auth-method]').forEach(tab => {
      const selected = tab.dataset.authMethod === authMethod;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      panel.hidden = !selected;
      panel.querySelectorAll('input').forEach(input => {
        input.disabled = !selected || methods.identity !== 'alternative' || authState !== 'pending';
      });
      if (selected && focus) tab.focus();
    });
  }
  const authTabs = $$('[data-auth-method]');
  authTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => chooseAuthMethod(tab.dataset.authMethod));
    tab.addEventListener('keydown', event => {
      let target;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') target = authTabs[1 - index];
      if (event.key === 'Home') target = authTabs[0];
      if (event.key === 'End') target = authTabs[authTabs.length - 1];
      if (target) { event.preventDefault(); chooseAuthMethod(target.dataset.authMethod, true); }
    });
  });
  function chooseMethod(group, method, focus = false) {
    methods[group] = method;
    const list = $(`[data-document-tabs="${group}"]`);
    if (!list) return;
    [...list.querySelectorAll('[role="tab"]')].forEach(tab => {
      const selected = tab.dataset.method === method;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      panel.hidden = !selected;
      panel.querySelectorAll('input').forEach(input => { input.disabled = !selected; });
      if (selected && focus) tab.focus();
    });
    chooseAuthMethod(authMethod);
    updateSubmit();
  }
  $$('[data-document-tabs]').forEach(list => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const group = list.dataset.documentTabs;
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => chooseMethod(group, tab.dataset.method));
      tab.addEventListener('keydown', event => {
        let target;
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') target = tabs[1 - index];
        if (event.key === 'Home') target = tabs[0];
        if (event.key === 'End') target = tabs[tabs.length - 1];
        if (target) { event.preventDefault(); chooseMethod(group, target.dataset.method, true); }
      });
    });
    chooseMethod(group, tabs.find(tab => tab.getAttribute('aria-selected') === 'true').dataset.method);
  });
  showAuth(authState);
  $$('[data-auth-preview]').forEach(button => button.addEventListener('click', () => {
    chooseMethod('identity', 'alternative');
    showAuth(button.dataset.authPreview);
    say('인증 디자인 상태 예시입니다. 실제 본인인증은 수행되지 않았습니다.');
  }));
  $('[data-record-retry]')?.addEventListener('click', () => {
    showAuth('pending');
    say('대기 화면 예시로 돌아왔습니다. 실제 QR 생성이나 인증 요청은 실행되지 않습니다.');
  });
  $('[data-record-push]')?.addEventListener('click', () => {
    const notice = $('[data-auth-push-status]');
    if (!notice) return;
    notice.hidden = false;
    notice.textContent = '퍼블리싱용 안내입니다. 실제 PUSH 요청이나 본인인증은 수행되지 않습니다.';
  });

  function renderFile(group, name = '') {
    const zone = $(`[data-file-zone="${group}"]`);
    if (!zone) return;
    const panel = zone.closest('[role="tabpanel"]');
    zone.querySelector('[data-file-caption]').textContent = name || '첨부파일 AREA';
    panel.querySelector('.record-file-actions').hidden = !name;
    panel.querySelector('[data-file-result]').textContent = name ? '로컬 선택 예시 · 업로드되지 않음' : '';
    attachments[group] = !!name;
  }
  function selectFile(group, file) {
    const input = $(`[data-record-file="${group}"]`);
    if (!file) { renderFile(group); return; }
    if (!/\.(pdf|jpe?g|png)$/i.test(file.name) || file.size > 10 * 1024 * 1024 || file.size === 0) {
      input.value = '';
      renderFile(group);
      say('PDF, JPG, PNG 형식의 10MB 이하 파일을 선택해 주세요. 빈 파일은 사용할 수 없습니다.');
      return;
    }
    // Inspect only name/size; never read, encode, upload, or retain the File object.
    renderFile(group, file.name);
    say('파일명만 화면에 표시했습니다. 파일 내용은 읽거나 전송하지 않습니다.');
  }
  $$('[data-record-file]').forEach(input => {
    const group = input.dataset.recordFile;
    input.addEventListener('change', () => selectFile(group, input.files[0]));
    const zone = $(`[data-file-zone="${group}"]`);
    for (const type of ['dragenter', 'dragover']) zone.addEventListener(type, event => {
      event.preventDefault(); zone.classList.add('is-dragover');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('is-dragover'));
    zone.addEventListener('drop', event => {
      event.preventDefault(); zone.classList.remove('is-dragover'); input.value = '';
      if (event.dataTransfer.files.length !== 1) { renderFile(group); say('서류별 파일을 하나씩 선택해 주세요.'); return; }
      selectFile(group, event.dataTransfer.files[0]);
    });
  });
  $$('[data-file-remove]').forEach(button => button.addEventListener('click', () => {
    const group = button.dataset.fileRemove;
    $(`[data-record-file="${group}"]`).value = '';
    renderFile(group);
    $(`[data-record-file="${group}"]`).focus();
    say('선택한 파일명을 화면에서 지웠습니다. 원본 파일은 변경되지 않았습니다.');
  }));
  const domain = $('[data-email-domain]');
  $('[data-email-select]')?.addEventListener('change', event => {
    domain.value = event.target.value;
    domain.readOnly = !!event.target.value;
    if (!domain.readOnly) domain.focus();
  });
  function sampleAddress() {
    if ($('[data-postcode]')) $('[data-postcode]').value = '00000';
    if ($('[data-address]')) $('[data-address]').value = '시연용 주소 (실제 주소 아님)';
  }
  $('[data-record-address]')?.addEventListener('click', () => {
    sampleAddress(); say('주소검색 연동 전 시연용 주소를 표시했습니다. 실제 주소검색은 실행되지 않습니다.');
  });
  $('[data-record-sample]')?.addEventListener('click', () => {
    $$('[data-sample]').forEach(input => { input.value = input.dataset.sample; });
    sampleAddress();
    if (domain) { domain.readOnly = false; $('[data-email-select]').value = ''; }
    if (step === '3') { const first = $('[data-record-choice]'); first.checked = true; first.setCustomValidity(''); }
    if (step === '4') {
      for (const group of ['identity', 'family']) {
        if (methods[group] === 'file') renderFile(group, `시연용-${group}.pdf (예시)`);
      }
      if (methods.identity === 'alternative') showAuth('success');
      $('[data-wallet-number]').value = '7950123';
    }
    say('시연용 예시를 채웠습니다. 실제 개인정보·파일·인증 결과가 아니며 저장되지 않습니다.');
  });
  $('[data-record-guide]')?.addEventListener('click', () => {
    guideViewed = true;
    say('기록열람 신청 안내를 새 탭으로 엽니다. 시연용 신청만 진행할 수 있습니다.');
  });
  const choices = $$('[data-record-choice]');
  choices.forEach(input => input.addEventListener('change', () => { choices[0].setCustomValidity(''); }));
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (step === '3') choices[0].setCustomValidity(choices.some(input => input.checked) ? '' : '열람할 기록을 하나 이상 선택해 주세요.');
    if (!form.reportValidity()) return;
    if (step === '4') {
      const identityReady = methods.identity === 'file' ? attachments.identity : authState === 'success';
      const familyReady = methods.family === 'file' ? attachments.family : /^\d+$/.test($('[data-wallet-number]').value.trim());
      if (!identityReady || !familyReady) { say('두 가지 제출서류를 확인해 주세요.'); return; }
      if (!guideViewed) { say('신청서식 내용 확인하기를 먼저 눌러 안내사항을 확인해 주세요.'); $('[data-record-guide]').focus(); return; }
    }
    form.reset();
    location.href = next[step];
  });
  $('[data-record-close]')?.addEventListener('click', () => {
    // Tabs opened by the index may not be script-closable. Always offer a usable fallback.
    window.close();
    say('창이 닫히지 않으면 브라우저 탭을 닫아 주세요.');
  });
  function clearSensitiveFields() {
    form?.reset();
    const pushNotice = $('[data-auth-push-status]');
    if (pushNotice) { pushNotice.textContent = ''; pushNotice.hidden = true; }
    $$('input:not([type="checkbox"]):not([type="radio"]), select').forEach(input => { input.value = ''; });
    for (const group of ['identity', 'family']) renderFile(group);
    if (domain) domain.readOnly = false;
    guideViewed = false;
  }
  window.addEventListener('pagehide', clearSensitiveFields);
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    clearSensitiveFields();
    showAuth('pending');
    say('개인정보 보호를 위해 이전 입력값을 지웠습니다.');
  });
})();
