(function () {
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  var links = nav.querySelectorAll('a:not(.btn)');

  function closeMenu() {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) closeMenu();
  });

  // link ativo conforme a seção visível
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (l) { l.classList.remove('is-active'); });
          map[en.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });

    // animação de entrada
    var targets = document.querySelectorAll('.carousel, .combo, .quote, .badge, .footer__cols > *');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    targets.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 4) * 80 + 'ms';
      io.observe(el);
    });
  }

  // abas do cardápio completo (sem JS, todas as categorias ficam visíveis)
  var tabs = document.querySelectorAll('.tab[data-tab]');
  var panels = document.querySelectorAll('.mpanel');
  function openTab(key) {
    tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.tab === key)); });
    panels.forEach(function (p) { p.hidden = p.dataset.panel !== key; });
  }
  if (tabs.length) {
    openTab(tabs[0].dataset.tab);
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { openTab(t.dataset.tab); });
    });
    document.querySelectorAll('[data-open-tab]').forEach(function (a) {
      a.addEventListener('click', function () { openTab(a.dataset.openTab); });
    });
    // links antigos (ex.: /batata.html -> /?aba=batatas#cardapio-completo) abrem a aba certa
    var aba = new URLSearchParams(location.search).get('aba');
    if (aba && document.getElementById('t-' + aba)) openTab(aba);
  }

  // cardápio completo em tela cheia: abre por qualquer link para #cardapio-completo
  // (inclusive os redirecionamentos do site antigo) e fecha no X, no Esc ou no "voltar"
  var full = document.getElementById('cardapio-completo');
  if (full) {
    var root = document.documentElement;
    root.classList.add('js-fullmenu');
    var fmTitle = full.querySelector('.fullmenu__title');
    fmTitle.id = 'fullmenu-title';
    full.setAttribute('role', 'dialog');
    full.setAttribute('aria-modal', 'true');
    full.setAttribute('aria-labelledby', 'fullmenu-title');
    var bar = document.createElement('div');
    bar.className = 'fullmenu__bar';
    var row = document.createElement('div');
    row.className = 'fullmenu__row';
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'fullmenu__close';
    closeBtn.setAttribute('aria-label', 'Fechar cardápio');
    closeBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    row.appendChild(fmTitle);
    row.appendChild(closeBtn);
    bar.appendChild(row);
    var fmTabs = full.querySelector('.tabs');
    if (fmTabs) bar.appendChild(fmTabs);
    full.insertBefore(bar, full.firstChild);

    var opener = null, pushed = false;
    var isOpen = function () { return full.classList.contains('is-open'); };
    var show = function () {
      if (isOpen()) return;
      full.classList.add('is-open');
      root.classList.add('menu-open');
      full.scrollTop = 0;
      closeBtn.focus({ preventScroll: true });
    };
    var hide = function () {
      if (!isOpen()) return;
      full.classList.remove('is-open');
      root.classList.remove('menu-open');
      if (opener) opener.focus({ preventScroll: true });
      opener = null;
    };
    var sync = function () {
      if (location.hash === '#cardapio-completo') show(); else hide();
    };
    var closeMenu2 = function () {
      if (pushed) { pushed = false; history.back(); return; }
      history.replaceState(null, '', location.pathname + location.search);
      hide();
    };
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href="#cardapio-completo"]');
      if (a && !isOpen()) { opener = a; pushed = location.hash !== '#cardapio-completo'; }
    }, true);
    closeBtn.addEventListener('click', closeMenu2);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) closeMenu2();
    });
    window.addEventListener('hashchange', sync);
    sync();
  }

  // listas longas do cardápio: mostra só os primeiros itens + botão "Ver todos"
  // (sem JS, a lista aparece inteira)
  document.querySelectorAll('.menu-list').forEach(function (list) {
    var total = list.children.length;
    if (total <= 10) return;
    list.classList.add('is-collapsed');
    var wrap = document.createElement('div');
    wrap.className = 'menu-more';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn--gold';
    btn.setAttribute('aria-expanded', 'false');
    var label = document.createElement('span');
    label.textContent = 'Ver todos os ' + total + ' itens';
    btn.appendChild(label);
    btn.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>');
    btn.addEventListener('click', function () {
      var open = list.classList.toggle('is-collapsed') === false;
      btn.setAttribute('aria-expanded', String(open));
      label.textContent = open ? 'Mostrar menos' : 'Ver todos os ' + total + ' itens';
      if (!open) list.scrollIntoView({ block: 'start' });
    });
    wrap.appendChild(btn);
    list.parentNode.insertBefore(wrap, list.nextSibling);
  });

  // carrossel das categorias: setas, bolinhas e troca automática
  // (pausa com o mouse em cima, no toque, com foco no teclado, fora da tela e
  // para quem pediu menos animação; sem JS, os cards rolam na horizontal)
  var carousel = document.querySelector('.carousel');
  var track = carousel && carousel.querySelector('.cards');
  if (track && track.children.length > 1) {
    var cards = track.children;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var arrow = function (d) {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
    };
    var cnav = document.createElement('div');
    cnav.className = 'carousel__nav';
    cnav.innerHTML =
      '<button type="button" class="carousel__btn" aria-label="Categoria anterior">' + arrow('M15 6l-6 6 6 6') + '</button>' +
      '<div class="carousel__dots"></div>' +
      '<button type="button" class="carousel__btn" aria-label="Próxima categoria">' + arrow('M9 6l6 6-6 6') + '</button>';
    carousel.appendChild(cnav);
    var dotsBox = cnav.querySelector('.carousel__dots');
    var btns = cnav.querySelectorAll('.carousel__btn');

    var stepW = function () { return cards[1].offsetLeft - cards[0].offsetLeft; };
    var maxScroll = function () { return track.scrollWidth - track.clientWidth; };
    var pageCount = function () { return Math.round(maxScroll() / stepW()) + 1; };
    var current = function () {
      if (track.scrollLeft >= maxScroll() - 4) return pageCount() - 1;
      return Math.round(track.scrollLeft / stepW());
    };
    var goTo = function (i) {
      var n = pageCount();
      i = (i + n) % n;
      track.scrollTo({ left: Math.min(i * stepW(), maxScroll()), behavior: reduce ? 'auto' : 'smooth' });
    };

    var built = 0;
    var buildDots = function () {
      var n = pageCount();
      if (n === built) return;
      built = n;
      dotsBox.innerHTML = '';
      for (var i = 0; i < n; i++) {
        var d = document.createElement('button');
        d.type = 'button';
        d.className = 'carousel__dot';
        d.setAttribute('aria-label', 'Ir para a posição ' + (i + 1) + ' de ' + n);
        d.dataset.i = i;
        dotsBox.appendChild(d);
      }
      cnav.hidden = n < 2;
      markDot();
    };
    var markDot = function () {
      var c = current();
      dotsBox.querySelectorAll('.carousel__dot').forEach(function (d, i) {
        if (i === c) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
    };

    var lastTouch = 0;
    var touched = function () { lastTouch = Date.now(); };
    btns[0].addEventListener('click', function () { touched(); goTo(current() - 1); });
    btns[1].addEventListener('click', function () { touched(); goTo(current() + 1); });
    dotsBox.addEventListener('click', function (e) {
      var d = e.target.closest('.carousel__dot');
      if (d) { touched(); goTo(+d.dataset.i); }
    });

    var ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; markDot(); });
    }, { passive: true });
    var resizeT;
    window.addEventListener('resize', function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(function () { buildDots(); markDot(); }, 150);
    });
    buildDots();

    if (!reduce) {
      var hover = false, focus = false, visible = true;
      carousel.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
      carousel.addEventListener('pointerleave', function () { hover = false; });
      carousel.addEventListener('focusin', function () { focus = true; });
      carousel.addEventListener('focusout', function () { focus = false; });
      ['pointerdown', 'touchstart', 'wheel'].forEach(function (ev) {
        track.addEventListener(ev, touched, { passive: true });
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.3 }).observe(carousel);
      }
      setInterval(function () {
        if (hover || focus || !visible || document.hidden || Date.now() - lastTouch < 7000) return;
        if (document.documentElement.classList.contains('menu-open')) return;
        goTo(current() + 1);
      }, 4500);
    }
  }

  document.getElementById('ano').textContent = new Date().getFullYear();
})();
