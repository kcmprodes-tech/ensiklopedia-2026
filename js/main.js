/* Dengar, Dengar, Dengar · Ensiklopedia 2026
   Interaksi halaman: entrance hero, kotak kejadian yang bergerak & berbalik,
   parallax, hero menempel dengan terowongan foto saat scroll, reveal saat scroll, tombol Dengarkan (Web Speech),
   tumpukan kartu persona, carousel tindak lanjut, dan peta suara. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Header: bayangan saat scroll + tautan aktif ---------- */
  const topbar = $('[data-topbar]');
  const onScroll = () => topbar && topbar.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const navLinks = $$('.topbar__nav a');
  if ('IntersectionObserver' in window && navLinks.length) {
    const byId = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navLinks.forEach((a) => a.classList.remove('is-active'));
        const a = byId.get(e.target.id);
        if (a) a.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    byId.forEach((_, id) => { const el = document.getElementById(id); if (el) navIO.observe(el); });
    // Hero tidak punya tautan menu: saat kembali ke hero, tidak ada tautan yang menyala.
    const heroTop = document.getElementById('top');
    if (heroTop) navIO.observe(heroTop);
  }

  /* ---------- Hero ---------- */
  const stage = $('[data-hero]');
  const tilesWrap = $('[data-tiles]');
  const tiles = tilesWrap ? $$('.tile', tilesWrap) : [];
  tiles.forEach((t, i) => t.style.setProperty('--i', i));

  // Salinan kotak untuk pita berjalan di layar kecil (disembunyikan di desktop).
  tiles.forEach((t) => {
    const c = t.cloneNode(true);
    c.classList.add('tile--clone');
    c.setAttribute('aria-hidden', 'true');
    tilesWrap.appendChild(c);
  });

  requestAnimationFrame(() => requestAnimationFrame(() => stage && stage.classList.add('is-in')));

  // Kotak berbalik bergiliran: sisi belakang memperdengarkan "suara warga".
  if (!reduceMotion && tiles.length) {
    const order = tiles.map((_, i) => i).sort(() => Math.random() - 0.5);
    let k = 0;
    setTimeout(() => {
      setInterval(() => {
        if (document.hidden) return;
        const i = order[k % order.length];
        k += 1;
        const pair = [tiles[i], tilesWrap.children[i + tiles.length]].filter(Boolean);
        pair.forEach((t) => t.classList.add('is-flipped'));
        setTimeout(() => pair.forEach((t) => t.classList.remove('is-flipped')), 2800);
      }, 1700);
    }, 2400);
  }

  // Parallax ringan mengikuti kursor.
  if (!reduceMotion && finePointer && stage) {
    const depth = tiles.map((t) => parseFloat(getComputedStyle(t).getPropertyValue('--depth')) || 1);
    let raf = 0;
    let mx = 0;
    let my = 0;
    const apply = () => {
      raf = 0;
      tiles.forEach((t, i) => {
        t.style.setProperty('--px', (-mx * 26 * depth[i]).toFixed(1));
        t.style.setProperty('--py', (-my * 20 * depth[i]).toFixed(1));
      });
    };
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    stage.addEventListener('pointerleave', () => { mx = 0; my = 0; if (!raf) raf = requestAnimationFrame(apply); });
  }

  /* ---------- Hero menempel + terowongan foto saat scroll (semua ukuran layar) ----------
     Selama hero menempel: kotak kejadian menyebar keluar, lalu foto & angka 2026
     muncul kecil dari tengah dan melaju membesar ke tepi (bergerak pelan terus,
     maju-mundur mengikuti scroll). Di akhir judul memudar. */
  const heroSec = $('[data-hero-section]');
  const pin = $('[data-hero-pin]');
  const warp = $('[data-warp]');
  if (heroSec && pin && warp && stage && tiles.length && !reduceMotion) {
    const wide = window.matchMedia('(min-width: 1100px)');
    const center = $('.hero__center', stage);
    const hint = $('.hero__hint', stage);
    const floats = tiles.map((t) => $('.tile__float', t));
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
    const easeIn = (x) => x * x * x;

    // Isi terowongan: kotak kejadian hero + foto pendukung, digandakan agar rapat.
    const photo = (src, chip) => {
      const el = document.createElement('div');
      el.className = 'warp__item';
      const img = document.createElement('img');
      img.src = src; img.alt = ''; img.decoding = 'async';
      el.appendChild(img);
      if (chip) el.appendChild(chip.cloneNode(true));
      return el;
    };
    const stat = (t) => {
      const tone = ['lime', 'blue', 'ink', 'white'].find((c) => t.classList.contains('tile--' + c)) || 'white';
      const el = document.createElement('div');
      el.className = 'warp__item warp__item--stat warp__item--' + tone;
      [['span', '.tile__date'], ['strong', '.tile__num'], ['em', '.tile__label']].forEach(([tag, sel]) => {
        const src = $(sel, t);
        if (!src) return;
        const n = document.createElement(tag);
        n.textContent = src.textContent;
        el.appendChild(n);
      });
      return el;
    };
    const base = tiles.map((t) => {
      const img = $('.tile__front img', t);
      return img ? photo(img.getAttribute('src'), $('.chip', t)) : stat(t);
    });
    ['karhutla-kabut', 'kursi-lipat', 'asap-jalan', 'bursa-kerja', 'antrean', 'borobudur']
      .forEach((n, i) => base.splice(1 + i * 2, 0, photo('assets/img/' + n + '.jpg')));
    const items = base.concat(base.map((n) => n.cloneNode(true)));
    items.forEach((n) => warp.appendChild(n));
    const jitter = items.map(() => [(Math.random() - 0.5) * 0.35, Math.random() * 0.03]);
    let meta = [];
    // Layar kecil memakai lebih sedikit foto (ringan di ponsel); sudut "golden angle" agar tersebar merata.
    const buildMeta = (count) => {
      meta = items.slice(0, count).map((el, i) => ({
        el,
        a: i * 2.39996 + jitter[i][0],
        z0: (i / count + jitter[i][1]) % 1,
      }));
      items.forEach((el, i) => { el.style.display = i < count ? '' : 'none'; });
    };

    let on = false;
    let isWide = true;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let pS = 0;
    let visible = true;
    let W = 0;
    let H = 0;
    let top0 = 0;
    let pinTop = 0;
    let runway = 1;
    let sizeK = 1;
    let vec = [];

    const clearScatter = () => {
      tiles.forEach((t, i) => { t.style.transform = ''; floats[i].style.opacity = ''; });
      tilesWrap.style.opacity = '';
      tilesWrap.style.translate = '';
      tilesWrap.style.scale = '';
    };
    const measure = () => {
      const wasWide = isWide;
      isWide = wide.matches;
      if (wasWide !== isWide || !meta.length) { clearScatter(); buildMeta(isWide ? items.length : 24); }
      if (topbar) heroSec.style.setProperty('--topbar-h', topbar.offsetHeight + 'px');
      W = pin.clientWidth;
      H = pin.clientHeight;
      sizeK = isWide ? 1 : clamp(W / 600, 0.6, 0.85);
      pinTop = parseFloat(getComputedStyle(pin).top) || 0;
      top0 = heroSec.getBoundingClientRect().top + window.scrollY;
      runway = Math.max(1, heroSec.offsetHeight - pin.offsetHeight);
      // Arah tiap kotak dari tengah panggung (pakai --x/--y Figma, bukan posisi yang sedang bergerak).
      const u = stage.clientWidth / 1440;
      vec = tiles.map((t) => {
        const cs = getComputedStyle(t);
        const v = (k) => parseFloat(cs.getPropertyValue(k)) || 0;
        return { dx: (v('--x') + v('--w') / 2 - 720) * u, dy: (v('--y') + v('--h') / 2 - 345) * u };
      });
    };
    const progress = () => clamp((window.scrollY + pinTop - top0) / runway);

    const frame = (now) => {
      raf = 0;
      if (!on) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      clock += dt;
      const p = progress();
      pS += (p - pS) * Math.min(1, dt * 7); // haluskan lompatan roda mouse / sentuhan
      heroSec.style.setProperty('--hp', p.toFixed(4));

      // 1) Kotak kejadian menyingkir.
      let gone;
      if (isWide) {
        // Desktop: tiap kotak menyebar keluar dan membesar, seolah terlewati.
        const e = easeIn(clamp(pS / 0.22));
        gone = e;
        tiles.forEach((t, i) => {
          if (e < 0.0005) { t.style.transform = ''; floats[i].style.opacity = ''; return; }
          t.style.transform = 'translate3d(' + (vec[i].dx * e * 1.5).toFixed(1) + 'px,' + (vec[i].dy * e * 1.5).toFixed(1) + 'px,0) scale(' + (1 + e * 0.8).toFixed(3) + ')';
          floats[i].style.opacity = (1 - smooth(0.35, 1, e)).toFixed(3);
        });
      } else {
        // Mobile: pita kotak turun sedikit, membesar, lalu hilang.
        const e = smooth(0, 0.2, pS);
        gone = e;
        tilesWrap.style.opacity = e ? (1 - e).toFixed(3) : '';
        tilesWrap.style.translate = e ? '0 ' + (e * 70).toFixed(1) + 'px' : '';
        tilesWrap.style.scale = e ? (1 + e * 0.12).toFixed(3) : '';
      }
      heroSec.classList.toggle('is-scattered', gone > 0.05);

      // 2) Terowongan: kedalaman d 0..1 -> kecil di tengah, besar di tepi.
      const wo = smooth(isWide ? 0.08 : 0.05, isWide ? 0.26 : 0.22, pS);
      warp.style.opacity = wo.toFixed(3);
      if (wo > 0.001) {
        const rx = W * (isWide ? 0.64 : 0.8);
        const ry = H * (isWide ? 0.64 : 0.58);
        meta.forEach((m) => {
          const d = (m.z0 + clock * 0.035 + pS * 1.3) % 1;
          const r = Math.pow(d, 1.7);
          const sc = (0.05 + 1.4 * Math.pow(d, 2.3)) * sizeK;
          const o = smooth(0.06, 0.2, d) * (d > 0.88 ? (1 - d) / 0.12 : 1);
          m.el.style.transform = 'translate3d(' + (Math.cos(m.a) * rx * r).toFixed(1) + 'px,' + (Math.sin(m.a) * ry * r).toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')';
          m.el.style.opacity = o.toFixed(3);
          m.el.style.zIndex = String(Math.round(d * 100));
        });
      }

      // 3) Judul memudar + blur di ujung hero; petunjuk hover hilang di awal.
      const f = smooth(0.78, 1, pS);
      center.style.opacity = f ? (1 - f * 0.75).toFixed(3) : '';
      center.style.filter = f ? 'blur(' + (f * 6).toFixed(2) + 'px)' : '';
      center.style.transform = f ? 'scale(' + (1 - f * 0.05).toFixed(4) + ')' : '';
      if (hint) hint.style.filter = 'opacity(' + (1 - smooth(0, 0.1, pS)).toFixed(3) + ')';

      // 4) Bar indikator (terisi lewat --hp). Di mobile baru muncul setelah pita kotak pergi.
      heroSec.style.setProperty('--prog-o', isWide ? '1' : smooth(0.06, 0.16, pS).toFixed(3));

      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (on && !raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };

    on = true;
    heroSec.classList.add('hero--warp');
    measure();
    pS = progress();
    kick();
    wide.addEventListener('change', () => { measure(); kick(); });
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    document.addEventListener('visibilitychange', kick);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); }).observe(heroSec);
    }
  }

  /* ---------- Reveal saat scroll ---------- */
  // Transisi "blur rise" bolak-balik: tampil saat masuk layar, kembali tersembunyi setelah benar-benar keluar.
  const reveals = $$('[data-reveal]');
  reveals.forEach((el) => {
    const sibs = $$(':scope > [data-reveal]', el.parentElement);
    el.style.setProperty('--ri', Math.max(0, sibs.indexOf(el)));
    if (el.hasAttribute('data-stagger')) Array.from(el.children).forEach((c, i) => c.style.setProperty('--ci', i));
  });
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.12) e.target.classList.add('in');
        else if (!e.isIntersecting) e.target.classList.remove('in');
      });
    }, { threshold: [0, 0.12], rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Tombol Dengarkan: dibacakan dengan Web Speech API ---------- */
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  let idVoice = null;
  const pickVoice = () => {
    if (!synth) return;
    const voices = synth.getVoices();
    idVoice = voices.find((v) => /^id(-|_|$)/i.test(v.lang)) || null;
  };
  if (synth) { pickVoice(); synth.addEventListener && synth.addEventListener('voiceschanged', pickVoice); }

  let playingBtn = null;
  let fakeTimer = 0;
  const setPlaying = (btn, on) => {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    const label = $('.btn-listen__text', btn);
    if (label) label.textContent = on ? 'Berhenti' : 'Dengarkan';
  };
  const stopAll = () => {
    if (synth) synth.cancel();
    clearTimeout(fakeTimer);
    if (playingBtn) setPlaying(playingBtn, false);
    playingBtn = null;
  };
  const speak = (btn, text) => {
    if (playingBtn === btn) { stopAll(); return; }
    stopAll();
    playingBtn = btn;
    setPlaying(btn, true);
    if (synth && text) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID';
      if (idVoice) u.voice = idVoice;
      u.rate = 0.95;
      u.onend = u.onerror = () => { if (playingBtn === btn) { setPlaying(btn, false); playingBtn = null; } };
      synth.speak(u);
    } else {
      fakeTimer = setTimeout(() => { setPlaying(btn, false); playingBtn = null; }, 2600);
    }
  };
  $$('[data-speak]').forEach((btn) => {
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', () => speak(btn, btn.dataset.speak));
  });

  /* ---------- Tumpukan kartu persona ---------- */
  const deck = $('[data-deck]');
  if (deck) {
    const cards = $$('[data-card]', deck);
    const n = cards.length;
    let front = n - 1; // kartu terakhir di DOM tampil paling depan
    const layout = () => cards.forEach((c, i) => { c.dataset.pos = String((i - front + n) % n); });
    layout();
    if (!reduceMotion) {
      let hover = false;
      deck.addEventListener('pointerenter', () => { hover = true; });
      deck.addEventListener('pointerleave', () => { hover = false; });
      setInterval(() => {
        if (document.hidden || hover) return;
        front = (front + 1) % n;
        layout();
      }, 3400);
    }
  }

  // Tautan artikel yang belum diisi URL-nya tidak melompat ke atas halaman.
  $$('a[data-artikel]').forEach((a) => a.addEventListener('click', (e) => {
    if (a.getAttribute('href') === '#') e.preventDefault();
  }));

  /* ---------- Carousel tindak lanjut ---------- */
  const carousel = $('[data-carousel]');
  if (carousel) {
    const track = $('[data-track]', carousel);
    const cases = $$('.case', track);
    const dotsWrap = $('[data-dots]', carousel);
    const dots = cases.map((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dot';
      b.setAttribute('aria-label', 'Kasus ' + (i + 1) + ': ' + $('h3', c).textContent);
      b.addEventListener('click', () => go(i));
      dotsWrap.appendChild(b);
      return b;
    });

    // Tandai langkah selesai / menunggu dari data-steps.
    cases.forEach((c) => {
      const ol = $('.steps', c);
      const done = parseInt(ol.dataset.steps, 10) || 0;
      $$('li', ol).forEach((li, j) => {
        if (j < done) li.classList.add('is-done'); else li.classList.add('is-wait');
        if (j + 1 < done) li.classList.add('is-line');
      });
    });

    const padLeft = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const maxScroll = () => track.scrollWidth - track.clientWidth;
    let idx = 0;
    const current = () => {
      if (track.scrollLeft >= maxScroll() - 4) return cases.length - 1;
      let best = 0;
      let bestD = Infinity;
      cases.forEach((c, i) => {
        const d = Math.abs(c.offsetLeft - padLeft() - track.scrollLeft);
        if (d < bestD) { bestD = d; best = i; }
      });
      return best;
    };
    const paint = () => {
      idx = current();
      dots.forEach((d, i) => d.setAttribute('aria-current', i === idx ? 'true' : 'false'));
    };
    const go = (i) => {
      const t = (i + cases.length) % cases.length;
      // scrollLeft + CSS scroll-behavior: scrollTo({behavior:'smooth'}) di sini ikut menggulir halaman.
      track.scrollLeft = cases[t].offsetLeft - padLeft();
    };
    let st = 0;
    track.addEventListener('scroll', () => { cancelAnimationFrame(st); st = requestAnimationFrame(paint); }, { passive: true });
    $('[data-prev]', carousel).addEventListener('click', () => go(idx - 1));
    $('[data-next]', carousel).addEventListener('click', () => go(idx >= cases.length - 1 || track.scrollLeft >= maxScroll() - 4 ? 0 : idx + 1));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
    });
    paint();

    if (!reduceMotion && 'IntersectionObserver' in window) {
      let visible = false;
      let paused = false;
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.4 }).observe(carousel);
      ['pointerenter', 'focusin'].forEach((ev) => carousel.addEventListener(ev, () => { paused = true; }));
      ['pointerleave', 'focusout'].forEach((ev) => carousel.addEventListener(ev, () => { paused = false; }));
      setInterval(() => {
        if (!visible || paused || document.hidden) return;
        go(track.scrollLeft >= maxScroll() - 4 ? 0 : idx + 1);
      }, 5200);
    }
  }

  /* ---------- Peta suara ---------- */
  const map = $('[data-map]');
  if (map) {
    const pins = $$('.pin', map);
    const pop = $('[data-pop]', map);
    const popProv = $('[data-pop-prov]', map);
    const popQuote = $('[data-pop-quote]', map);
    const popSpeak = $('[data-pop-speak]', map);
    const hint = $('[data-map-hint]');
    const filters = $$('[data-filters] .filter');
    pins.forEach((p, i) => { p.style.setProperty('--n', i); p.setAttribute('aria-pressed', 'false'); });
    popSpeak.setAttribute('aria-pressed', 'false');

    if ('IntersectionObserver' in window && !reduceMotion) {
      const mio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { map.classList.add('in'); mio.disconnect(); } }, { threshold: 0.3 });
      mio.observe(map);
    } else {
      map.classList.add('in');
    }

    const close = () => {
      pop.hidden = true;
      pins.forEach((p) => p.setAttribute('aria-pressed', 'false'));
      if (playingBtn === popSpeak) stopAll();
    };
    const open = (pin) => {
      pins.forEach((p) => p.setAttribute('aria-pressed', p === pin ? 'true' : 'false'));
      popProv.textContent = pin.dataset.prov;
      popQuote.textContent = '“' + pin.dataset.quote + '”';
      if (playingBtn === popSpeak) stopAll();
      pop.hidden = false;
      // posisikan dekat pin, tetap di dalam peta
      const mw = map.clientWidth;
      const pw = pop.offsetWidth;
      const ph = pop.offsetHeight;
      let left = pin.offsetLeft + 18;
      if (left + pw > mw) left = pin.offsetLeft - pw - 18;
      left = Math.max(0, left);
      let top = pin.offsetTop - ph / 2;
      top = Math.max(-20, Math.min(top, map.clientHeight - ph + 20));
      pop.style.left = left + 'px';
      pop.style.top = top + 'px';
      hint.textContent = 'Suara dari ' + pin.dataset.prov + '. Ketuk titik lain atau tekan Esc untuk menutup.';
    };
    pins.forEach((pin) => pin.addEventListener('click', (e) => {
      e.stopPropagation();
      if (pin.getAttribute('aria-pressed') === 'true') close(); else open(pin);
    }));
    popSpeak.addEventListener('click', (e) => {
      e.stopPropagation();
      speak(popSpeak, popProv.textContent + '. ' + popQuote.textContent);
    });
    pop.addEventListener('click', (e) => e.stopPropagation());
    document.addEventListener('click', () => { if (!pop.hidden) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) close(); });

    filters.forEach((f) => f.addEventListener('click', () => {
      filters.forEach((x) => x.setAttribute('aria-pressed', x === f ? 'true' : 'false'));
      const topic = f.dataset.topic;
      pins.forEach((p) => {
        const off = topic !== 'semua' && p.dataset.topic !== topic;
        p.classList.toggle('is-dim', off);
        if (off && p.getAttribute('aria-pressed') === 'true') close();
      });
      const count = pins.filter((p) => !p.classList.contains('is-dim')).length;
      hint.textContent = topic === 'semua'
        ? 'Ketuk titik berdenyut untuk mendengar suara warga di provinsi itu.'
        : count + ' provinsi bersuara tentang ' + f.textContent.toLowerCase() + '.';
    }));

    /* Saat idle (pengguna belum mengetuk titik): satu kartu suara tampil di provinsi acak,
       berganti tiap 3 detik. Berhenti setelah titik atau kartu diketuk. */
    if (!reduceMotion) {
      const card = document.createElement('div');
      card.className = 'vox';
      card.hidden = true;
      card.setAttribute('aria-hidden', 'true'); // isi sama dengan tombol titik yang sudah bisa diakses
      card.innerHTML = '<span class="vox__prov"></span><p class="vox__quote"></p>';
      map.appendChild(card);
      let current = null;
      let auto = true;
      let mapSeen = false;
      let paused = false;
      let timer = 0;

      const hideCard = () => {
        if (current) current.classList.remove('is-voice');
        card.hidden = true;
      };
      const show = (pin) => {
        hideCard();
        current = pin;
        pin.classList.add('is-voice');
        card.firstChild.textContent = pin.dataset.prov;
        card.lastChild.textContent = '“' + pin.dataset.quote + '”';
        card.hidden = false;
        const w = card.offsetWidth;
        const h = card.offsetHeight;
        const cx = pin.offsetLeft + pin.offsetWidth / 2;
        const cy = pin.offsetTop + pin.offsetHeight / 2;
        const below = cy - h - 20 < -6; // titik terlalu dekat tepi atas: kartu di bawah titik
        const left = Math.max(0, Math.min(map.clientWidth - w, cx - w / 2));
        card.classList.toggle('vox--below', below);
        card.style.left = left + 'px';
        card.style.top = (below ? cy + 20 : cy - h - 20) + 'px';
        card.style.setProperty('--tail', Math.max(16, Math.min(w - 16, cx - left)) + 'px');
        card.style.animation = 'none';
        void card.offsetWidth; // ulang animasi masuk
        card.style.animation = '';
      };
      // Urutan acak seperti kocokan kartu: semua provinsi tampil dulu sebelum ada yang berulang.
      let bag = [];
      const next = () => {
        if (!auto || !mapSeen || paused || document.hidden || !pop.hidden) return;
        bag = bag.filter((p) => !p.classList.contains('is-dim'));
        if (!bag.length) {
          bag = pins.filter((p) => !p.classList.contains('is-dim') && p !== current);
          for (let i = bag.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
        }
        const pin = bag.shift();
        if (pin) show(pin);
      };
      // Tampilkan sekarang, lalu ganti tiap 3 detik sejak saat ini.
      const restart = () => {
        clearInterval(timer);
        next();
        timer = setInterval(next, 3000);
      };
      const stopAuto = () => {
        auto = false;
        clearInterval(timer);
        hideCard();
      };

      timer = setInterval(next, 3000);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([e]) => {
          mapSeen = e.isIntersecting;
          if (mapSeen && auto && card.hidden) restart();
        }, { threshold: 0.35 }).observe(map);
      } else {
        mapSeen = true;
      }
      // Jeda saat kursor/fokus di peta supaya kartu bisa dibaca dan diketuk.
      map.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') paused = true; });
      map.addEventListener('pointerleave', () => { paused = false; });
      map.addEventListener('focusin', () => { paused = true; });
      map.addEventListener('focusout', () => { paused = false; });
      // Pengguna mengetuk titik atau kartu: mode otomatis selesai.
      pins.forEach((pin) => pin.addEventListener('click', stopAuto));
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        const pin = current;
        stopAuto();
        if (pin) open(pin);
      });
      // Filter: kartu dari titik yang diredupkan langsung diganti.
      filters.forEach((f) => f.addEventListener('click', () => {
        if (auto && current && current.classList.contains('is-dim')) { hideCard(); current = null; restart(); }
      }));
      // Ukuran berubah: posisi kartu lama tidak berlaku lagi.
      let rw = map.clientWidth;
      window.addEventListener('resize', () => {
        if (map.clientWidth === rw) return;
        rw = map.clientWidth;
        if (auto && current && !card.hidden) show(current);
      });
    }
  }

  // Hentikan suara saat pindah tab.
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAll(); });
})();
