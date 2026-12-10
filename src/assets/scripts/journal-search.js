const search = document.querySelector('#journal-search');
const category = document.querySelector('#journal-category');
const cards = [...document.querySelectorAll('.journal-card')];
const empty = document.querySelector('.journal-empty');

function filterArticles() {
  const query = search.value.trim().toLocaleLowerCase();
  let visible = 0;
  for (const card of cards) {
    const matches = card.textContent.toLocaleLowerCase().includes(query) &&
      (!category.value || card.dataset.category === category.value);
    card.hidden = !matches;
    if (matches) visible++;
  }
  empty.hidden = visible > 0;
}
search.addEventListener('input', filterArticles);
category.addEventListener('change', filterArticles);
