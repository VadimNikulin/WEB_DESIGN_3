/* NIKLIKS. Скрипт не меняет раскладку: только тема и фильтр карточек.
   Число колонок считает CSS Grid, JavaScript ширину окна не проверяет. */
(function () {
  'use strict';

  /* ---------- Переключатель темы ---------- */
  var root = document.documentElement;
  var toggle = document.querySelector('[data-theme-toggle]');

  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem('nikliks-theme', theme); } catch (e) { /* приватный режим — тема просто не запомнится */ }
    if (toggle) {
      toggle.setAttribute('aria-label', theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
    }
  }

  if (toggle) {
    setTheme(root.getAttribute('data-theme') || 'dark');
    toggle.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------- Фильтр и поиск на странице «Проекты» ---------- */
  var list = document.querySelector('[data-projects]');
  if (!list) return;

  var items = Array.prototype.slice.call(list.querySelectorAll('[data-types]'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var search = document.querySelector('[data-search]');
  var count = document.querySelector('[data-count]');
  var empty = document.querySelector('[data-empty]');
  var emptyTitle = document.querySelector('[data-empty-title]');
  var reset = document.querySelector('[data-reset]');
  var current = 'all';

  // 1 проект, 2 проекта, 5 проектов
  function plural(n) {
    var mod10 = n % 10, mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return n + ' проект';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return n + ' проекта';
    return n + ' проектов';
  }

  function apply() {
    var query = (search ? search.value : '').trim().toLowerCase();
    var shown = 0;
    items.forEach(function (item) {
      var byType = current === 'all' || item.getAttribute('data-types').split(' ').indexOf(current) !== -1;
      var byText = !query || item.getAttribute('data-search').indexOf(query) !== -1;
      var visible = byType && byText;
      item.hidden = !visible;
      if (visible) shown += 1;
    });
    // название выбранного фильтра берём из текста кнопки
    var active = chips.filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; })[0];
    var name = active ? active.textContent : '';

    if (shown === 0) {
      count.textContent = 'Ничего не найдено';
      emptyTitle.textContent = query
        ? 'По запросу «' + search.value.trim() + '» ничего не найдено'
        : 'В категории «' + name + '» пока нет проектов';
    } else {
      count.textContent = plural(shown) + (current === 'all' ? '' : ' / фильтр «' + name + '»');
    }
    list.hidden = shown === 0;
    empty.hidden = shown !== 0;
  }

  function select(filter) {
    current = filter;
    chips.forEach(function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-filter') === filter ? 'true' : 'false');
    });
    apply();
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      select(chip.getAttribute('data-filter'));
    });
  });

  if (search) search.addEventListener('input', apply);

  // «Показать все проекты» в пустом состоянии: сбрасывает фильтр и поиск
  if (reset) {
    reset.addEventListener('click', function () {
      if (search) search.value = '';
      select('all');
    });
  }
})();
