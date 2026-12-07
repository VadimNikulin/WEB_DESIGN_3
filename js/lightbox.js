/* ЛАЙТБОКС пр 8: миниатюры меняют главный кадр, по клику кадр открывается крупно.
   Код сгенерировал ИИшкой (Gemini)*/
(function () {
  'use strict';

  var gallery = document.querySelector('[data-gallery]');
  if (!gallery) return;

  var items = Array.prototype.slice.call(gallery.querySelectorAll('[data-gallery-item]'));
  if (!items.length) return;

  var mainLink = gallery.querySelector('[data-gallery-main]');
  var mainImg = gallery.querySelector('[data-gallery-main-img]');
  var mainLabel = gallery.querySelector('[data-gallery-label]');
  var expandBtn = gallery.querySelector('[data-gallery-expand]');
  var projectTitle = (document.getElementById('project-title') || {}).textContent || '';

  var frames = items.map(function (a) {
    return { src: a.getAttribute('href'), caption: a.getAttribute('data-caption') || '' };
  });
  var total = frames.length;
  var current = 0;

  function label(i) {
    return 'Кадр ' + (i + 1) + ' из ' + total + ' / ' + frames[i].caption;
  }

  /* Главный кадр */
  function setMain(i) {
    current = i;
    if (mainImg.getAttribute('src') !== frames[i].src) {
      mainImg.style.opacity = '0';
      var next = new Image();
      next.onload = next.onerror = function () {
        mainImg.src = frames[i].src;
        mainImg.style.opacity = '';
      };
      next.src = frames[i].src;
    }
    mainImg.alt = projectTitle + ': ' + frames[i].caption;
    mainLink.href = frames[i].src;
    mainLabel.textContent = label(i);
    items.forEach(function (a, n) {
      a.classList.toggle('is-active', n === i);
      if (n === i) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  items.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      setMain(i);
    });
  });

  /* Лайтбокс */
  var box = document.createElement('div');
  box.className = 'lightbox';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Просмотр кадров проекта');
  box.innerHTML =
    '<div class="lightbox__dialog">' +
      '<div class="lightbox__top">' +
        '<p class="lightbox__caption" aria-live="polite"></p>' +
        '<button class="lightbox__btn" type="button" data-lb-close aria-label="Закрыть просмотр">' +
          '<img src="icons/close-dark.svg" width="24" height="24" alt=""></button>' +
      '</div>' +
      '<div class="lightbox__frame">' +
        '<img class="lightbox__img" alt="">' +
        '<button class="lightbox__btn lightbox__nav lightbox__nav--prev" type="button" data-lb-prev aria-label="Предыдущий кадр">' +
          '<img src="icons/chevron-left-dark.svg" width="24" height="24" alt=""></button>' +
        '<button class="lightbox__btn lightbox__nav lightbox__nav--next" type="button" data-lb-next aria-label="Следующий кадр">' +
          '<img src="icons/chevron-right-dark.svg" width="24" height="24" alt=""></button>' +
      '</div>' +
      '<p class="lightbox__hint">← → листать / Esc закрыть</p>' +
    '</div>';
  document.body.appendChild(box);

  var lbImg = box.querySelector('.lightbox__img');
  var lbCaption = box.querySelector('.lightbox__caption');
  var btnClose = box.querySelector('[data-lb-close]');
  var btnPrev = box.querySelector('[data-lb-prev]');
  var btnNext = box.querySelector('[data-lb-next]');
  var opener = null; // чтобы вернуть фокус после закрытия

  function preload(i) {
    var img = new Image();
    img.src = frames[(i + total) % total].src;
  }

  function show(i) {
    i = (i + total) % total; // после последнего снова первый
    lbImg.classList.add('is-changing');
    lbImg.onload = function () { lbImg.classList.remove('is-changing'); };
    lbImg.src = frames[i].src;
    lbImg.alt = projectTitle + ': ' + frames[i].caption;
    lbCaption.textContent = projectTitle + ' / ' + label(i).charAt(0).toLowerCase() + label(i).slice(1);
    setMain(i);
    preload(i + 1);
    preload(i - 1);
  }

  function open(i, from) {
    opener = from || document.activeElement;
    // убираю прокрутку страницы,
    // полосу прокрутки компенсирую, чтобы ничего не дёрнулось
    var scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbar > 0) document.body.style.paddingRight = scrollbar + 'px';
    box.hidden = false;
    show(i);
    requestAnimationFrame(function () { box.classList.add('is-open'); });
    btnClose.focus();
    document.addEventListener('keydown', onKey);
  }

  function close() {
    box.classList.remove('is-open');
    box.hidden = true;
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    document.removeEventListener('keydown', onKey);
    if (opener && opener.focus) opener.focus();
  }

  function onKey(e) {
    if (e.key === 'Escape') { close(); }
    else if (e.key === 'ArrowLeft') { show(current - 1); }
    else if (e.key === 'ArrowRight') { show(current + 1); }
    else if (e.key === 'Tab') {
      // фокус не уходит из лайтбокса
      var focusable = [btnClose, btnPrev, btnNext];
      var at = focusable.indexOf(document.activeElement);
      e.preventDefault();
      var step = e.shiftKey ? -1 : 1;
      focusable[(at + step + focusable.length) % focusable.length].focus();
    }
  }

  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', function () { show(current - 1); });
  btnNext.addEventListener('click', function () { show(current + 1); });

  // клик по фону закрывает
  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.classList.contains('lightbox__dialog')) close();
  });

  // свайп: влево следующий, вправо предыдущий
  var startX = null, startY = null;
  lbImg.addEventListener('pointerdown', function (e) { startX = e.clientX; startY = e.clientY; });
  lbImg.addEventListener('pointerup', function (e) {
    if (startX === null) return;
    var dx = e.clientX - startX, dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
  });
  lbImg.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* Что открывает лайтбокс */
  mainLink.addEventListener('click', function (e) {
    e.preventDefault();
    open(current, mainLink);
  });

  // кнопка «на весь экран» только со скриптом
  expandBtn.hidden = false;
  expandBtn.addEventListener('click', function () { open(current, expandBtn); });

  // кадры этапов тоже открывают лайтбокс
  Array.prototype.slice.call(document.querySelectorAll('[data-gallery-open]')).forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      open(parseInt(a.getAttribute('data-gallery-open'), 10) || 0, a);
    });
  });
})();
