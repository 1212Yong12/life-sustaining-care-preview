/* Publishing-only local search. No guessed video URLs or synthetic extra pages. */
(() => {
  const form = document.querySelector('[data-video-search]');
  if (!form) return;

  const cards = [...document.querySelectorAll('[data-video-card]')];
  const count = document.querySelector('[data-video-count]');
  const empty = document.querySelector('[data-video-empty]');
  const status = document.querySelector('[data-video-status]');
  const pagination = document.querySelector('[data-video-pagination]');
  const initialCount = count.textContent;
  const normalize = text => text.trim().toLocaleLowerCase('ko-KR');

  form.addEventListener('submit', event => {
    event.preventDefault();
    const keyword = normalize(form.elements.keyword.value);
    const category = form.elements.category.value;
    const target = form.elements.target.value;
    const searching = Boolean(keyword || category);
    let matches = 0;

    cards.forEach(card => {
      const title = card.querySelector('h2').textContent;
      const author = card.querySelector('.community-media-card__meta span').textContent;
      const text = target === 'title' ? title : target === 'author' ? author : title + ' ' + author;
      const visible = (!category || card.dataset.videoCategory === category) && normalize(text).includes(keyword);
      card.hidden = !visible;
      if (visible) matches++;
    });

    count.textContent = searching ? '총 ' + matches + '건' : initialCount;
    empty.hidden = matches !== 0;
    pagination.hidden = searching;
    status.hidden = !searching;
    status.textContent = searching ? '퍼블리싱 예시 영상 6건 내 검색 결과입니다. 실제 전체 목록은 데이터 연결 후 제공됩니다.' : '';
  });
})();
