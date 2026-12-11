'use strict';
/* =====================================================================
   EventPass — Page d'accueil : carrousel, compte à rebours, cartes
   ===================================================================== */
(function () {
  const upcoming = currentEvents();   // en cours ou à venir

  /* ---------- Carrousel des événements phares ---------- */
  let featured = upcoming.filter(e => e.featured).slice(0, 4);
  if (!featured.length) featured = upcoming.slice(0, 3);

  const slidesEl = document.getElementById('slides');
  const dotsEl = document.getElementById('dots');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  const toggleBtn = document.getElementById('car-toggle');
  const carousel = document.getElementById('carousel');
  const n = featured.length;

  slidesEl.innerHTML = featured.map((ev, i) => {
    const cat = catOf(ev.category);
    const bookable = isBookable(ev);
    return `
    <article class="slide" data-cat="${ev.category}" role="group" aria-roledescription="diapositive" aria-label="${i + 1} sur ${n}">
      <div class="slide-photo" data-event-id="${ev.id}" style="background-image:url('${ev.image || 'assets/exhibition.webp'}'),url('${ev.fallbackImage || 'assets/exhibition.webp'}')" aria-hidden="true"></div>
      <div class="container slide-inner">
        <div class="slide-text">
          <span class="badge">${cat.icon} ${esc(cat.single)} · À la une</span>
          <h2>${esc(ev.title)}</h2>
          <p>${esc(ev.summary)}</p>
          <ul class="chips">
            <li>${icon('calendar')} ${esc(ev.dateLabel || fmtShortDate(ev.start))}</li>
            <li>${icon('pin')} ${esc(ev.city)}</li>
            <li>${icon('card')} ${priceLabel(ev.price)}</li>
          </ul>
          <div class="slide-actions">
            ${bookable
              ? `<a class="btn btn-primary btn-lg" href="reservation.html?event=${ev.id}">Réserver</a>`
              : `<button class="btn btn-lg" type="button" disabled>Complet</button>`}
            <a class="btn btn-ghost btn-lg" href="evenements.html?event=${ev.id}">Voir les détails</a>
          </div>
        </div>
        
        



        <div class="slide-art" aria-hidden="true"><span>${cat.icon}</span></div>



      </div>
    </article>`;

    
  }).join('');
/*mouzika*/
  dotsEl.innerHTML = featured.map((ev, i) =>
    `<button class="dot" type="button" data-i="${i}" aria-label="Aller à l’événement ${i + 1} : ${esc(ev.title)}"></button>`
  ).join('');

  let index = 0;
  let timer = null;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let playing = !reduceMotion;

  function go(i) {
    index = (i + n) % n;
    slidesEl.style.transform = `translateX(-${index * 100}%)`;
    [...slidesEl.children].forEach((slide, k) => {
      slide.inert = k !== index;
      slide.setAttribute('aria-hidden', k === index ? 'false' : 'true');
    });
    [...dotsEl.children].forEach((dot, k) => {
      if (k === index) dot.setAttribute('aria-current', 'true'); else dot.removeAttribute('aria-current');
    });
  }
  /*fléche*/
  function start() { stop(); if (playing && n > 1) timer = setInterval(() => go(index + 1), 6000); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function syncToggle() {
    toggleBtn.innerHTML = icon(playing ? 'pause' : 'play');
    toggleBtn.setAttribute('aria-label', playing ? 'Mettre le défilement en pause' : 'Reprendre le défilement automatique');
    slidesEl.setAttribute('aria-live', playing ? 'off' : 'polite');
  }

  if (n) {
    prevBtn.addEventListener('click', () => { go(index - 1); start(); });
    nextBtn.addEventListener('click', () => { go(index + 1); start(); });
    dotsEl.addEventListener('click', e => {
      const b = e.target.closest('.dot');
      if (b) { go(Number(b.dataset.i)); start(); }
    });
    toggleBtn.addEventListener('click', () => { playing = !playing; syncToggle(); start(); });

    // Pause pendant la lecture (survol / focus clavier)
    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', start);

    // Navigation clavier (flèches)
    carousel.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { go(index - 1); start(); }
      if (e.key === 'ArrowRight') { go(index + 1); start(); }
    });

    // Balayage tactile
    let startX = null;
    slidesEl.addEventListener('pointerdown', e => { startX = e.clientX; });
    slidesEl.addEventListener('pointerup', e => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) { go(index + (dx < 0 ? 1 : -1)); start(); }
    });

    syncToggle();
    go(0);
    start();
  } else {
    [prevBtn, nextBtn, toggleBtn].forEach(b => { b.hidden = true; });
  }

  /* ---------- Compte à rebours vers le prochain événement ---------- */
  const cd = {
    title: document.getElementById('cd-title'),
    meta: document.getElementById('cd-meta'),
    link: document.getElementById('cd-link'),
    d: document.getElementById('cd-days'),
    h: document.getElementById('cd-hours'),
    m: document.getElementById('cd-mins'),
    s: document.getElementById('cd-secs')
  };
  let target = upcomingEvents()[0] || null;   // prochain départ

  function showTarget() {
    if (!target) {
      cd.title.textContent = 'Aucun événement à venir pour le moment';
      cd.meta.textContent = 'Revenez bientôt ou réinitialisez la démo depuis le pied de page.';
      cd.link.hidden = true;
      return;
    }
    cd.title.textContent = target.title;
    cd.meta.textContent = `${target.dateLabel || fmtDate(target.start)} · ${target.city} · horaire indicatif`;
    cd.link.href = `reservation.html?event=${target.id}`;
    cd.link.hidden = !isBookable(target);
  }
  function tick() {
    if (!target) return;
    let diff = target.start - Date.now();
    if (diff <= 0) { target = upcomingEvents()[0] || null; showTarget(); if (!target) return; diff = target.start - Date.now(); }
    const total = Math.floor(diff / 1000);
    cd.d.textContent = pad(Math.floor(total / 86400));
    cd.h.textContent = pad(Math.floor((total % 86400) / 3600));
    cd.m.textContent = pad(Math.floor((total % 3600) / 60));
    cd.s.textContent = pad(total % 60);
  }
  showTarget();
  tick();
  setInterval(tick, 1000);

  /* ---------- Cartes « À venir » ---------- */
  document.getElementById('upcoming-grid').innerHTML = upcoming.slice(0, 6).map(eventCard).join('');

  /* ---------- Catégories populaires ---------- */
  document.getElementById('category-grid').innerHTML = CATEGORIES.map(c => {
    const count = upcoming.filter(e => e.category === c.id).length;
    return `
    <a class="cat-card" data-cat="${c.id}" href="evenements.html?cat=${c.id}">
      <span class="cat-icon" aria-hidden="true">${c.icon}</span>
      <h3>${esc(c.label)}</h3>
      <p>${esc(c.desc)}</p>
      <span class="cat-count">${count} événement${plural(count, '', 's')} à venir</span>
    </a>`;
  }).join('');
})();