/* interaccion.js — HOMART
   Todas las animaciones e interacciones son opcionales:
   sin JavaScript el sitio sigue funcionando. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  document.addEventListener('DOMContentLoaded', function () {
    initReveal();
    initTilt();
    initProgressAndTop();
    initGallery();
    initBrand();
    initTyped();
    initParallax();
    initCounters();
    initNavPill();
    initCursorGlow();
    initMagnetic();
    initTipos();
    initCopy();
    initComposer();
    initTimeline();
    initLab();
  });

  /* ---------- Confeti (se usa en varios sitios) ---------- */
  var COLORS = ['#6c4cf0', '#ff7ab8', '#8df0d0', '#ffe66d', '#ffa36b', '#7cc4ff'];

  function burst(x, y, n) {
    if (reduce) return;
    n = n || 16;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      var a = Math.random() * Math.PI * 2;
      var v = 50 + Math.random() * 130;
      s.className = 'confetti';
      s.style.cssText =
        '--x0:' + x + 'px;--y0:' + y + 'px;' +
        '--x1:' + (x + Math.cos(a) * v).toFixed(0) + 'px;' +
        '--y1:' + (y + Math.sin(a) * v + 90).toFixed(0) + 'px;' +
        '--rot:' + ((Math.random() * 720 - 360) | 0) + 'deg;' +
        '--cc:' + COLORS[i % COLORS.length];
      if (i % 3 === 0) s.style.borderRadius = '50%';
      document.body.appendChild(s);
      s.addEventListener('animationend', function () { this.remove(); });
    }
  }

  // Confeti desde el punto del clic (o desde el centro del elemento si fue con teclado)
  function burstAt(el, ev, n) {
    if (ev && ev.detail > 0 && ev.clientX) { burst(ev.clientX, ev.clientY, n); return; }
    var r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, n);
  }

  /* ---------- 1. Aparecer al hacer scroll ---------- */
  function initReveal() {
    if (reduce || !('IntersectionObserver' in window)) return;
    var groups = ['.cards > article', '.contact-list li', '.stats li', '.composer', 'main section > h2'];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    groups.forEach(function (sel) {
      $$(sel).forEach(function (el, i) {
        el.classList.add('reveal');
        el.style.setProperty('--d', (i % 3) * 90 + 'ms');
        io.observe(el);
      });
    });
  }

  /* ---------- 2. Tarjetas con inclinación 3D ---------- */
  function initTilt() {
    if (reduce || !canHover) return;
    $$('.cards > article').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      });
    });
  }

  /* ---------- 3. Barra de progreso y botón "volver arriba" ---------- */
  function initProgressAndTop() {
    var bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    var top = document.createElement('button');
    top.type = 'button';
    top.className = 'to-top';
    top.setAttribute('aria-label', 'Volver arriba');
    top.textContent = '↑';
    document.body.appendChild(top);
    top.addEventListener('click', function (e) {
      burstAt(top, e, 10);
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });

    var ticking = false;
    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var y = window.scrollY || document.documentElement.scrollTop;
      bar.style.setProperty('--progress', max > 0 ? Math.min(y / max, 1) : 0);
      top.classList.toggle('is-visible', y > 500);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- 4. Galería de videos: filtros, vista previa y visor ---------- */
  function initGallery() {
    var cards = $$('.work');
    if (!cards.length) return;

    cards.forEach(function (card) {
      var video = $('video', card);
      if (!video) return;
      function play() {
        video.preload = 'auto';
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      }
      function stop() { video.pause(); }
      video.addEventListener('playing', function () { card.classList.add('is-playing'); });
      video.addEventListener('pause', function () { card.classList.remove('is-playing'); });
      card._play = play; card._stop = stop;

      if (reduce) return;
      if (canHover) {
        card.addEventListener('mouseenter', play);
        card.addEventListener('mouseleave', function () { stop(); video.currentTime = 0; });
        card.addEventListener('focusin', play);
        card.addEventListener('focusout', stop);
      } else if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { en.isIntersecting ? play() : stop(); });
        }, { threshold: 0.65 }).observe(card);
      }
    });

    var chips = $$('.filters .chip[data-filter]');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function (e) {
        var f = chip.getAttribute('data-filter');
        chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        burstAt(chip, e, 8);
        cards.forEach(function (card) {
          var show = f === 'todos' || card.getAttribute('data-cat') === f;
          card.hidden = !show;
          card.classList.remove('is-entering');
          if (show) {
            void card.offsetWidth;
            card.classList.add('is-entering');
            card.classList.add('is-visible');
          }
        });
      });
    });

    var dlg = document.getElementById('visor');
    if (!dlg || typeof dlg.showModal !== 'function') return;
    var vVideo = $('.visor__video', dlg);
    var vTitle = $('#visor-titulo', dlg);
    var vDesc = $('.visor__desc', dlg);
    var current = null;

    function visibleCards() { return cards.filter(function (c) { return !c.hidden; }); }

    function load(card) {
      current = card;
      var link = $('a[data-video]', card);
      vVideo.src = link.getAttribute('data-video');
      vVideo.poster = link.getAttribute('data-poster') || '';
      vTitle.textContent = $('h3', card).textContent;
      vDesc.textContent = $('p', card).textContent;
      var p = vVideo.play();
      if (p && p.catch) p.catch(function () {});
    }

    cards.forEach(function (card) {
      $$('a[data-video]', card).forEach(function (a) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          if (card._stop) card._stop();
          load(card);
          dlg.showModal();
        });
      });
    });

    $$('[data-dir]', dlg).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var list = visibleCards();
        var i = list.indexOf(current);
        var d = parseInt(btn.getAttribute('data-dir'), 10);
        load(list[(i + d + list.length) % list.length]);
      });
    });

    $('.visor__close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') $('[data-dir="1"]', dlg).click();
      if (e.key === 'ArrowLeft')  $('[data-dir="-1"]', dlg).click();
    });
    dlg.addEventListener('close', function () {
      vVideo.pause();
      vVideo.removeAttribute('src');
      vVideo.load();
    });
  }

  /* ---------- 5. Logo HOMART: las letras se acercan al cursor y giran al hacer clic ---------- */
  function initBrand() {
    var brand = $('.brand');
    if (!brand) return;
    var ltrs = $$('.ltr', brand);

    ltrs.forEach(function (l) {
      l.addEventListener('click', function (e) {
        l.classList.remove('is-spin');
        void l.offsetWidth;
        l.classList.add('is-spin');
        burst(e.clientX, e.clientY, 20);
      });
      l.addEventListener('animationend', function (ev) {
        if (ev.animationName === 'spin') l.classList.remove('is-spin');
      });
    });

    if (reduce || !canHover) return;
    var px = 0, py = 0, raf = 0;

    function update() {
      raf = 0;
      ltrs.forEach(function (l) {
        var r = l.getBoundingClientRect();
        var dx = px - (r.left + r.width / 2);
        var dy = py - (r.top + r.height / 2);
        var d = Math.sqrt(dx * dx + dy * dy);
        var R = 240;
        if (d < R) {
          var f = 1 - d / R;
          l.style.translate = (dx * f * 0.2).toFixed(1) + 'px ' + (dy * f * 0.2).toFixed(1) + 'px';
          l.style.scale = (1 + f * 0.16).toFixed(3);
        } else {
          l.style.translate = '';
          l.style.scale = '';
        }
      });
    }
    window.addEventListener('pointermove', function (e) {
      if (window.scrollY > 700) return;
      px = e.clientX; py = e.clientY;
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
  }

  /* ---------- 6. Texto que se escribe solo ---------- */
  function initTyped() {
    var el = $('.typed');
    if (!el || reduce) return;
    var words = ['negocio', 'pastelería', 'tienda', 'restaurante', 'proyecto', 'marca'];
    var w = 0, c = 0, del = false;
    function tick() {
      var word = words[w];
      c += del ? -1 : 1;
      el.textContent = word.slice(0, c);
      var wait = del ? 45 : 95;
      if (!del && c === word.length) { del = true; wait = 1500; }
      else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 350; }
      setTimeout(tick, wait);
    }
    setTimeout(tick, 1800);
  }

  /* ---------- 7. Formas de la cabecera siguen al cursor (parallax) ---------- */
  function initParallax() {
    var header = $('.site-header');
    if (!header || reduce || !canHover) return;
    header.addEventListener('pointermove', function (e) {
      var r = header.getBoundingClientRect();
      header.style.setProperty('--px', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      header.style.setProperty('--py', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    });
    header.addEventListener('pointerleave', function () {
      header.style.setProperty('--px', 0);
      header.style.setProperty('--py', 0);
    });
  }

  /* ---------- 8. Números que suben ---------- */
  function initCounters() {
    var els = $$('[data-count]');
    if (!els.length) return;
    function run(el) {
      var end = parseInt(el.getAttribute('data-count'), 10);
      if (reduce) { el.textContent = end; return; }
      var t0 = null, dur = 1100;
      function step(t) {
        if (t0 === null) t0 = t;
        var p = Math.min((t - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * eased);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 9. Menú: píldora que se desliza (solo escritorio) ---------- */
  function initNavPill() {
    var ul = document.getElementById('menu-principal');
    if (!ul) return;
    var mq = window.matchMedia('(min-width: 768px)');
    var pill = null;

    function links() { return $$('a', ul); }
    function currentLink() { return $('a[aria-current="page"]', ul) || links()[0]; }

    function place(a) {
      if (!pill || !a) return;
      pill.style.width = a.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + a.offsetLeft + 'px)';
      links().forEach(function (l) { l.classList.toggle('is-lit', l === a); });
    }
    function onEnter(e) { place(e.currentTarget); }
    function onLeave() { place(currentLink()); }

    function setup() {
      if (mq.matches && !pill) {
        pill = document.createElement('li');
        pill.className = 'nav-pill';
        pill.setAttribute('aria-hidden', 'true');
        ul.insertBefore(pill, ul.firstChild);
        ul.classList.add('has-pill');
        place(currentLink());
        requestAnimationFrame(function () { requestAnimationFrame(function () { pill && pill.classList.add('is-ready'); }); });
        links().forEach(function (a) {
          a.addEventListener('mouseenter', onEnter);
          a.addEventListener('focus', onEnter);
          a.addEventListener('mouseleave', onLeave);
          a.addEventListener('blur', onLeave);
        });
      } else if (!mq.matches && pill) {
        links().forEach(function (a) {
          a.removeEventListener('mouseenter', onEnter);
          a.removeEventListener('focus', onEnter);
          a.removeEventListener('mouseleave', onLeave);
          a.removeEventListener('blur', onLeave);
          a.classList.remove('is-lit');
        });
        ul.removeChild(pill);
        ul.classList.remove('has-pill');
        pill = null;
      }
    }
    setup();
    mq.addEventListener('change', setup);
    window.addEventListener('load', function () { place(currentLink()); });
    window.addEventListener('resize', function () { if (pill) place($('a.is-lit', ul) || currentLink()); });
  }

  /* ---------- 10. Resplandor que sigue al cursor ---------- */
  function initCursorGlow() {
    if (reduce || !canHover) return;
    var g = document.createElement('div');
    g.className = 'cursor-glow';
    g.setAttribute('aria-hidden', 'true');
    document.body.appendChild(g);
    var tx = 0, ty = 0, x = 0, y = 0, running = false;
    function loop() {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      g.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      if (Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) requestAnimationFrame(loop);
      else running = false;
    }
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      g.classList.add('is-on');
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { g.classList.remove('is-on'); });
  }

  /* ---------- 11. Botones "magnéticos" ---------- */
  function initMagnetic() {
    if (reduce || !canHover) return;
    $$('.btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var x = (e.clientX - (r.left + r.width / 2)) * 0.18;
        var y = (e.clientY - (r.top + r.height / 2)) * 0.3;
        b.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
  }

  /* ---------- 12. Tipos de página y de envío: ver qué incluye, elegir y barra inferior ---------- */
  function initTipos() {
    var cards = $$('.type');
    if (!cards.length) return;
    var tipoCards = cards.filter(function (c) { return !c.classList.contains('envio'); });
    var envioCards = cards.filter(function (c) { return c.classList.contains('envio'); });

    var bar = document.createElement('div');
    bar.className = 'pick-bar';
    bar.setAttribute('role', 'status');
    bar.innerHTML = '<span class="pick-bar__text"></span><a class="btn" href="contacto.html">Pedir información</a>';
    document.body.appendChild(bar);
    var barText = $('.pick-bar__text', bar);
    var barGo = $('.btn', bar);

    function picked(list, attr) {
      return list.filter(function (c) { return c.classList.contains('is-picked'); })
                 .map(function (c) { return c.getAttribute(attr); });
    }

    function refresh() {
      var tipos = picked(tipoCards, 'data-tipo');
      var envio = picked(envioCards, 'data-envio')[0];
      var parts = [];
      if (tipos.length === 1) parts.push('Elegiste: ' + tipos[0]);
      else if (tipos.length > 1) parts.push(tipos.length + ' elegidas: ' + tipos.join(', '));
      if (envio) parts.push('Envío: ' + envio);
      bar.classList.toggle('is-visible', parts.length > 0);
      barText.textContent = parts.join(' · ');

      var qs = [];
      if (tipos.length) qs.push('tipo=' + encodeURIComponent(tipos.join('|')));
      if (envio) qs.push('envio=' + encodeURIComponent(envio));
      barGo.href = 'contacto.html' + (qs.length ? '?' + qs.join('&') : '');
    }

    function setPicked(card, on) {
      var btn = $('.type__pick', card);
      card.classList.toggle('is-picked', on);
      if (btn) {
        btn.setAttribute('aria-pressed', String(on));
        btn.textContent = on ? '✓ Elegido' : 'Elegir';
      }
    }

    cards.forEach(function (card) {
      var more = $('.type__more', card);
      var moreBtn = $('.type__more-btn', card);
      var pickBtn = $('.type__pick', card);
      var isEnvio = card.classList.contains('envio');

      if (moreBtn && more) {
        var closed = moreBtn.textContent;
        moreBtn.addEventListener('click', function () {
          var open = more.classList.toggle('is-open');
          moreBtn.setAttribute('aria-expanded', String(open));
          moreBtn.textContent = open ? 'Ocultar' : closed;
        });
      }
      if (pickBtn) {
        pickBtn.addEventListener('click', function (e) {
          var on = !card.classList.contains('is-picked');
          // El envío es de una sola opción: al elegir uno se suelta el otro
          if (isEnvio && on) envioCards.forEach(function (o) { if (o !== card) setPicked(o, false); });
          setPicked(card, on);
          if (on) burstAt(pickBtn, e, 18);
          refresh();
        });
      }
    });
  }

  /* ---------- 13. Copiar datos de contacto ---------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-100px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (err) { reject(err); }
      ta.remove();
    });
  }

  function flash(btn, msg, ok) {
    var old = btn._label || btn.textContent;
    btn._label = old;
    btn.textContent = msg;
    clearTimeout(btn._t);
    btn._t = setTimeout(function () { btn.textContent = old; }, 1700);
    return ok;
  }

  function initCopy() {
    $$('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        copyText(btn.getAttribute('data-copy')).then(function () {
          flash(btn, '¡Copiado!');
          burstAt(btn, e, 12);
        }, function () { flash(btn, 'No se pudo copiar'); });
      });
    });
  }

  /* ---------- 14. Contacto: armar el mensaje, cotizar y enviarlo por WhatsApp ---------- */

  // Opciones válidas del probador de estilo (se usan también para validar el enlace ?estilo=)
  var ESTILO_OK = {
    color:  ['Violeta', 'Rosa', 'Menta', 'Naranja', 'Azul'],
    fuente: ['Moderna', 'Elegante', 'Divertida', 'Técnica'],
    modo:   ['Claro', 'Oscuro']
  };

  function readEstilo(raw) {
    var p = (raw || '').split('|');
    if (p.length !== 3) return null;
    if (ESTILO_OK.color.indexOf(p[0]) === -1 || ESTILO_OK.fuente.indexOf(p[1]) === -1 || ESTILO_OK.modo.indexOf(p[2]) === -1) return null;
    return { color: p[0], fuente: p[1], modo: p[2] };
  }

  function initComposer() {
    var form = document.getElementById('composer-form');
    if (!form) return;
    var nameI = document.getElementById('nombre');
    var det = document.getElementById('detalle');
    var chips = $$('#tipo-chips .chip');
    var opts = $$('#envio-opts .opt');
    var prev = document.getElementById('preview');
    var send = document.getElementById('wa-send');
    var copyBtn = document.getElementById('copy-msg');
    var waLink = document.getElementById('link-wa') || send;
    var base = waLink.getAttribute('href').split('?')[0];
    var typingT = null;

    // --- Cotizador ---
    var P = window.HOMART_PRECIOS || null;
    var quoteBox = document.getElementById('quote');
    var quoteLines = document.getElementById('quote-lines');
    var quoteTotal = document.getElementById('quote-total');
    var quoteNote = document.getElementById('quote-note');
    var extras = { seccion: 0, video: 0, rapida: false };
    var MAX_EXTRA = 12;
    var shownTotal = 0, tweenRaf = 0;

    function money(n) { return (P ? P.moneda : 'S/') + ' ' + n; }
    function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }

    function selectedTipos() {
      return chips.filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; })
                  .map(function (c) { return c.getAttribute('data-tipo'); });
    }
    function selectedEnvio() {
      return opts.filter(function (o) { return o.getAttribute('aria-pressed') === 'true'; })
                 .map(function (o) { return o.getAttribute('data-envio'); })[0];
    }

    // Devuelve { lines: [[texto, precio]], total, desde }
    function quote() {
      var q = { lines: [], total: 0, desde: false };
      if (!P) return q;
      selectedTipos().forEach(function (t) {
        var pr = P.tipos[t] || 0;
        var desde = (P.tiposDesde || []).indexOf(t) !== -1;
        q.lines.push([t, (desde ? 'desde ' : '') + money(pr)]);
        q.total += pr;
        if (desde) q.desde = true;
      });
      var env = selectedEnvio();
      if (env) {
        var pe = P.envios[env] || 0;
        q.lines.push(['Envío: ' + env, pe ? '+' + money(pe) : 'Incluido']);
        q.total += pe;
      }
      if (extras.seccion) {
        var a = extras.seccion * P.extras.seccion;
        q.lines.push([plural(extras.seccion, 'sección extra', 'secciones extra'), '+' + money(a)]);
        q.total += a;
      }
      if (extras.video) {
        var b = extras.video * P.extras.video;
        q.lines.push([plural(extras.video, 'video', 'videos'), '+' + money(b)]);
        q.total += b;
      }
      if (extras.rapida) {
        q.lines.push(['Entrega rápida', '+' + money(P.extras.rapida)]);
        q.total += P.extras.rapida;
      }
      return q;
    }

    function tweenTotal(to, desde) {
      var label = function (n) { return (desde ? 'desde ' : '') + money(n); };
      cancelAnimationFrame(tweenRaf);
      if (reduce || shownTotal === to) { shownTotal = to; quoteTotal.textContent = label(to); return; }
      var from = shownTotal, t0 = null, dur = 450;
      function step(t) {
        if (t0 === null) t0 = t;
        var p = Math.min((t - t0) / dur, 1);
        var e = 1 - Math.pow(1 - p, 3);
        quoteTotal.textContent = label(Math.round(from + (to - from) * e));
        if (p < 1) tweenRaf = requestAnimationFrame(step);
        else shownTotal = to;
      }
      tweenRaf = requestAnimationFrame(step);
    }

    function renderQuote() {
      if (!P || !quoteBox) return;
      quoteBox.hidden = false;
      var q = quote();
      quoteLines.innerHTML = '';
      if (!q.lines.length) {
        var li = document.createElement('li');
        li.className = 'quote__empty';
        li.textContent = 'Elige un tipo de página para ver tu precio.';
        quoteLines.appendChild(li);
      } else {
        q.lines.forEach(function (l) {
          var li = document.createElement('li');
          var a = document.createElement('span'); a.textContent = l[0];
          var b = document.createElement('b'); b.textContent = l[1];
          li.appendChild(a); li.appendChild(b);
          quoteLines.appendChild(li);
        });
      }
      tweenTotal(q.total, q.desde && q.total > 0);
      quoteNote.textContent = q.desde
        ? 'Las páginas personalizadas se conversan: el precio final se confirma por WhatsApp.'
        : 'Es un precio estimado. Te lo confirmamos por WhatsApp antes de empezar.';
    }

    // --- Estilo que viene del probador (?estilo=Color|Fuente|Modo) ---
    var estilo = null;
    var estiloBox = document.getElementById('estilo-pick');
    var estiloTxt = document.getElementById('estilo-txt');
    var estiloQuitar = document.getElementById('estilo-quitar');
    function renderEstilo() {
      if (!estiloBox) return;
      estiloBox.hidden = !estilo;
      if (estilo) estiloTxt.textContent = estilo.color + ' · letra ' + estilo.fuente.toLowerCase() + ' · modo ' + estilo.modo.toLowerCase();
    }

    function message() {
      var nombre = nameI.value.trim();
      var tipos = selectedTipos();
      var lines = ['Hola HOMART 👋' + (nombre ? ' Soy ' + nombre + '.' : '')];
      lines.push(tipos.length ? 'Me interesa: ' + tipos.join(', ') + '.' : 'Quiero información sobre sus páginas.');
      var envio = selectedEnvio();
      if (envio) lines.push('Quiero recibirla por: ' + envio + '.');
      var ex = [];
      if (extras.seccion) ex.push(plural(extras.seccion, 'sección extra', 'secciones extra'));
      if (extras.video) ex.push(plural(extras.video, 'video', 'videos'));
      if (extras.rapida) ex.push('entrega rápida');
      if (ex.length) lines.push('Extras: ' + ex.join(', ') + '.');
      if (estilo) lines.push('Estilo: color ' + estilo.color.toLowerCase() + ', letra ' + estilo.fuente.toLowerCase() + ', modo ' + estilo.modo.toLowerCase() + '.');
      var d = det.value.trim();
      if (d) lines.push(d);
      lines.push('¿Me pueden dar más información?');
      return lines.join('\n');
    }

    function render(instant) {
      renderQuote();
      var msg = message();
      send.href = base + '?text=' + encodeURIComponent(msg);
      clearTimeout(typingT);
      if (reduce || instant) { prev.classList.remove('is-typing'); prev.textContent = msg; return; }
      prev.classList.add('is-typing');
      typingT = setTimeout(function () {
        prev.textContent = msg;
        prev.classList.remove('is-typing');
      }, 260);
    }

    // Elegir tipos / envío / estilo desde un enlace (?tipo=A|B&envio=...&estilo=...)
    try {
      var params = new URLSearchParams(window.location.search);
      var q = params.get('tipo');
      if (q) {
        var wanted = q.split('|');
        chips.forEach(function (c) {
          if (wanted.indexOf(c.getAttribute('data-tipo')) !== -1) c.setAttribute('aria-pressed', 'true');
        });
      }
      var qe = params.get('envio');
      if (qe) {
        opts.forEach(function (o) {
          if (o.getAttribute('data-envio') === qe) o.setAttribute('aria-pressed', 'true');
        });
      }
      estilo = readEstilo(params.get('estilo'));
    } catch (err) { /* navegador antiguo: se ignora */ }

    // Rellenar los precios que se muestran en las tarjetas de extras
    if (P) {
      $$('[data-precio]').forEach(function (el) { el.textContent = P.extras[el.getAttribute('data-precio')]; });
      $$('[data-moneda]').forEach(function (el) { el.textContent = P.moneda; });
      $$('[data-incluidas]').forEach(function (el) { el.textContent = P.seccionesIncluidas; });
    } else {
      var ex = document.getElementById('extras');
      if (ex) ex.hidden = true;
    }

    chips.forEach(function (c) {
      c.addEventListener('click', function (e) {
        var on = c.getAttribute('aria-pressed') !== 'true';
        c.setAttribute('aria-pressed', String(on));
        if (on) burstAt(c, e, 8);
        render();
      });
    });
    // Tipo de envío: una sola opción (si tocas la elegida, se quita)
    opts.forEach(function (o) {
      o.addEventListener('click', function (e) {
        var on = o.getAttribute('aria-pressed') !== 'true';
        opts.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        o.setAttribute('aria-pressed', String(on));
        if (on) burstAt(o, e, 14);
        render();
      });
    });

    // Extras: contadores y entrega rápida
    $$('.stepper__btn').forEach(function (b) {
      b.addEventListener('click', function (e) {
        var k = b.getAttribute('data-extra');
        var n = extras[k] + parseInt(b.getAttribute('data-step'), 10);
        extras[k] = Math.max(0, Math.min(MAX_EXTRA, n));
        document.getElementById('val-' + k).textContent = extras[k];
        if (n > 0 && n <= MAX_EXTRA && parseInt(b.getAttribute('data-step'), 10) > 0) burstAt(b, e, 6);
        render();
      });
    });
    var rapidaBtn = document.getElementById('extra-rapida');
    if (rapidaBtn) {
      rapidaBtn.addEventListener('click', function (e) {
        extras.rapida = !extras.rapida;
        rapidaBtn.setAttribute('aria-pressed', String(extras.rapida));
        rapidaBtn.textContent = extras.rapida ? '✓ Agregada' : 'Agregar';
        if (extras.rapida) burstAt(rapidaBtn, e, 10);
        render();
      });
    }

    if (estiloQuitar) {
      estiloQuitar.addEventListener('click', function () { estilo = null; renderEstilo(); render(); });
    }

    nameI.addEventListener('input', function () { render(); });
    det.addEventListener('input', function () { render(); });
    form.addEventListener('submit', function (e) { e.preventDefault(); });

    send.addEventListener('click', function (e) { burstAt(send, e, 24); });
    copyBtn.addEventListener('click', function (e) {
      copyText(message()).then(function () {
        flash(copyBtn, '¡Mensaje copiado!');
        burstAt(copyBtn, e, 14);
      }, function () { flash(copyBtn, 'No se pudo copiar'); });
    });

    renderEstilo();
    render(true);
  }

  /* ---------- 15. Línea de tiempo: el camino se completa al hacer scroll ---------- */
  function initTimeline() {
    var tl = document.getElementById('timeline');
    if (!tl) return;
    var steps = $$('.step', tl);
    var ticking = false;

    function setAll() {
      tl.style.setProperty('--fill', 1);
      steps.forEach(function (s) { s.classList.add('is-active'); });
    }
    if (reduce) { setAll(); return; }

    function update() {
      ticking = false;
      var vh = window.innerHeight;
      var mark = vh * 0.6;                       // altura de la pantalla donde "se pinta" el camino
      var first = $('.step__dot', steps[0]).getBoundingClientRect();
      var last = $('.step__dot', steps[steps.length - 1]).getBoundingClientRect();
      var y0 = first.top + first.height / 2;
      var y1 = last.top + last.height / 2;
      var f = y1 > y0 ? (mark - y0) / (y1 - y0) : 1;
      tl.style.setProperty('--fill', Math.max(0, Math.min(1, f)).toFixed(3));
      steps.forEach(function (s) {
        var d = $('.step__dot', s).getBoundingClientRect();
        s.classList.toggle('is-active', d.top + d.height / 2 <= mark);
      });
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------- 16. Probador de estilo en vivo ---------- */
  function initLab() {
    var mock = document.getElementById('lab-mock');
    if (!mock) return;
    var colors = {
      Violeta: '#6c4cf0', Rosa: '#d6277f', Menta: '#0a8068', Naranja: '#d4470a', Azul: '#1966cc'
    };
    var fonts = {
      Moderna:   ['"Outfit", system-ui, sans-serif', '"Outfit", system-ui, sans-serif'],
      Elegante:  ['"Lora", Georgia, serif', '"Lora", Georgia, serif'],
      Divertida: ['"Pacifico", "Comic Sans MS", cursive', '"Outfit", system-ui, sans-serif'],
      'Técnica': ['"Space Mono", ui-monospace, monospace', '"Space Mono", ui-monospace, monospace']
    };
    var state = { color: 'Violeta', fuente: 'Moderna', modo: 'Claro' };
    var status = document.getElementById('lab-status');
    var usar = document.getElementById('lab-usar');
    var groups = {
      color:  $$('#lab-colores .swatch'),
      fuente: $$('#lab-fuentes .chip'),
      modo:   $$('#lab-modos .chip')
    };
    var attr = { color: 'data-color', fuente: 'data-fuente', modo: 'data-modo' };

    function apply(announce) {
      var dark = state.modo === 'Oscuro';
      var st = mock.style;
      st.setProperty('--m-accent', colors[state.color]);
      st.setProperty('--m-head', fonts[state.fuente][0]);
      st.setProperty('--m-body', fonts[state.fuente][1]);
      st.setProperty('--m-bg', dark ? '#16132e' : '#ffffff');
      st.setProperty('--m-soft', dark ? '#221e44' : '#f4f1ff');
      st.setProperty('--m-text', dark ? '#f2f0ff' : '#1d1747');
      st.setProperty('--m-muted', dark ? '#b9b4df' : '#53507a');
      st.setProperty('--m-line', dark ? '#3a3568' : '#ddd6f7');
      Object.keys(groups).forEach(function (k) {
        groups[k].forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(attr[k]) === state[k])); });
      });
      usar.href = 'contacto.html?estilo=' + encodeURIComponent([state.color, state.fuente, state.modo].join('|'));
      if (announce && status) status.textContent = 'Vista previa: ' + state.color + ', letra ' + state.fuente.toLowerCase() + ', modo ' + state.modo.toLowerCase() + '.';
    }

    Object.keys(groups).forEach(function (k) {
      groups[k].forEach(function (b) {
        b.addEventListener('click', function (e) {
          state[k] = b.getAttribute(attr[k]);
          if (!reduce) { mock.classList.remove('is-pulse'); void mock.offsetWidth; mock.classList.add('is-pulse'); }
          apply(true);
          burstAt(b, e, 6);
        });
      });
    });
    usar.addEventListener('click', function (e) { burstAt(usar, e, 20); });
    apply(false);
  }
})();
