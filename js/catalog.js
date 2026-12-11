'use strict';
/* =====================================================================
   EventPass — Catalogue : recherche, filtres combinés, tri, modale
   ===================================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const grid = $('grid');
  const countEl = $('result-count');
  const search = $('f-search');
  const fCat = $('f-cat');
  const fCity = $('f-city');
  const fDate = $('f-date');
  const fPrice = $('f-price');
  const fSort = $('f-sort');
  const fHide = $('f-hide');
  const resetBtn = $('f-reset');
  const resetCount = $('reset-count');

  /* ----- Options des listes déroulantes (générées depuis les données) ----- */
  fCat.insertAdjacentHTML('beforeend', CATEGORIES.map(c => `<option value="${c.id}">${esc(c.label)}</option>`).join(''));
  const cities = [...new Set(EVENTS.map(e => e.city))].sort((a, b) => a.localeCompare(b, 'fr'));
  fCity.insertAdjacentHTML('beforeend', cities.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join(''));
  fDate.min = toInputDate(Date.now());

  /* ----- Filtres rapides (période) ----- */
  let period = '';
  function periodRange(key) {
    const now = new Date();
    const day0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const D = 86400000;
    if (key === 'week') return [Date.now(), day0 + 7 * D];
    if (key === 'month') return [Date.now(), new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime()];
    if (key === 'weekend') {
      const dow = now.getDay();                       // 0 = dimanche
      const toFri = dow === 0 ? -2 : dow === 6 ? -1 : 5 - dow;
      const fri = day0 + toFri * D;
      return [Math.max(fri, day0), fri + 3 * D];      // vendredi 00h → lundi 00h
    }
    return null;
  }
  function matchesPeriod(ev) {
    if (!period) return true;
    if (period === 'live') return ev.start <= Date.now() && endOf(ev) > Date.now();
    if (period === 'free') return ev.price === 0 && endOf(ev) > Date.now();
    const r = periodRange(period);
    return !r || (ev.start < r[1] && endOf(ev) > r[0]);
  }
  $('quick-filters').addEventListener('click', e => {
    const b = e.target.closest('[data-period]');
    if (!b) return;
    period = b.dataset.period;
    $('quick-filters').querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    render();
  });

  /* ----- Filtres ----- */
  function matchesPrice(ev, key) {
    switch (key) {
      case 'free': return ev.price === 0;
      case 'lt30': return ev.price > 0 && ev.price < 30;
      case '30-80': return ev.price >= 30 && ev.price <= 80;
      case 'gt80': return ev.price > 80;
      default: return true;
    }
  }

  function filteredEvents() {
    const q = norm(search.value.trim());
    const from = fDate.value ? fromInputDate(fDate.value) : null;

    const list = EVENTS.filter(ev => {
      if (q) {
        const haystack = norm([ev.title, ev.city, ev.venue, catOf(ev.category).label, ev.summary].join(' '));
        if (!haystack.includes(q)) return false;
      }
      if (fCat.value && ev.category !== fCat.value) return false;
      if (fCity.value && ev.city !== fCity.value) return false;
      if (from !== null && ev.start < from) return false;
      if (!matchesPrice(ev, fPrice.value)) return false;
      if (!matchesPeriod(ev)) return false;
      if (fHide.checked && availability(ev) === 'full') return false;
      return true;
    });

    const sorters = {
      'date-asc': (a, b) => a.start - b.start,
      'date-desc': (a, b) => b.start - a.start,
      'price-asc': (a, b) => a.price - b.price || a.start - b.start,
      'price-desc': (a, b) => b.price - a.price || a.start - b.start
    };
    return list.sort(sorters[fSort.value] || sorters['date-asc']);
  }

  function activeFilterCount() {
    return [search.value.trim(), fCat.value, fCity.value, fDate.value, fPrice.value, fHide.checked ? '1' : '', period].filter(Boolean).length;
  }

  function render() {
    const list = filteredEvents();
    const total = EVENTS.length;
    const n = list.length;

    countEl.textContent = `${n} événement${plural(n, '', 's')} trouvé${plural(n, '', 's')}` + (n !== total ? ` sur ${total}` : '');

    const active = activeFilterCount();
    resetCount.textContent = active;
    resetCount.hidden = active === 0;

    if (!n) {
      grid.innerHTML = `
        <div class="empty" role="status">
          <span class="empty-icon" aria-hidden="true">${icon('search')}</span>
          <h3>Aucun événement trouvé</h3>
          <p>Aucun résultat ne correspond à vos critères. Essayez d’élargir votre recherche.</p>
          <button class="btn btn-primary" type="button" data-reset>Réinitialiser les filtres</button>
        </div>`;
      return;
    }
    grid.innerHTML = list.map(eventCard).join('');
  }

  function resetFilters() {
    search.value = '';
    fCat.value = '';
    fCity.value = '';
    fDate.value = '';
    fPrice.value = '';
    fSort.value = 'date-asc';
    fHide.checked = false;
    period = '';
    $('quick-filters').querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.period === '')));
    render();
    search.focus();
  }

  /* ----- Écouteurs ----- */
  search.addEventListener('input', render);              // recherche instantanée
  [fCat, fCity, fDate, fPrice, fSort, fHide].forEach(el => el.addEventListener('change', render));
  $('filters').addEventListener('submit', e => e.preventDefault());
  resetBtn.addEventListener('click', resetFilters);

  grid.addEventListener('click', e => {
    const reset = e.target.closest('[data-reset]');
    if (reset) { resetFilters(); return; }
    const link = e.target.closest('[data-details]');
    if (link) { e.preventDefault(); openDetails(link.dataset.details); }
  });

  /* ----- Fenêtre modale de détails ----- */
  function openDetails(id) {
    const ev = getEvent(id);
    if (!ev) return;
    const cat = catOf(ev.category);
    const av = availability(ev);
    const rem = remainingSeats(ev);
    const taken = Math.round(((ev.capacity - rem) / ev.capacity) * 100);
    const conditions = [...COMMON_CONDITIONS, ...(ev.extra || [])];

    const html = `
    <div class="detail" data-cat="${ev.category}">
      <div class="detail-cover"><img src="${ev.image || 'assets/exhibition.webp'}" data-event-id="${ev.id}" alt="Photo — ${esc(ev.title)}" style="object-position:${ev.imagePos || 'center'}" onerror="this.onerror=null;this.src='${ev.fallbackImage || 'assets/exhibition.webp'}';window.EventPhotos&&EventPhotos.upgrade(this)">${ev.imageCredit ? `<span class="photo-credit">${esc(ev.imageCredit)}</span>` : ''}</div>
      <div class="detail-content">
        <div class="badges">
          <span class="badge badge-cat">${esc(cat.single)}</span>
          <span class="badge badge-${av}">${AVAIL_LABEL[av]}</span>
        </div>
        <h2>${esc(ev.title)}</h2>
        <p class="lead">${esc(ev.description)}</p>

        <dl class="detail-meta">
          <div><dt>Date</dt><dd>${esc(ev.dateLabel || fmtDate(ev.start))}</dd></div>
          <div><dt>Horaires</dt><dd>${esc(ev.timeLabel || 'À confirmer auprès de l’organisateur')}</dd></div>
          <div><dt>Lieu</dt><dd>${esc(ev.venue)}</dd></div>
          <div><dt>Tarif indicatif (démo)</dt><dd>${ev.price === 0 ? 'Gratuit' : fmtTND(ev.price) + ' / billet standard'}</dd></div>
        </dl>

        <p class="demo-disclaimer">Disponibilité et capacité affichées à titre de démonstration : elles ne proviennent pas de la billetterie de l’organisateur.</p>
        <div class="meter" role="img" aria-label="${taken} % des places réservées"><span style="width:${taken}%"></span></div>

        <h3>Programme</h3>
        <ol class="program-list">
          ${ev.program.map(([t, label]) => `<li><time>${esc(t)}</time><span>${esc(label)}</span></li>`).join('')}
        </ol>

        <h3>Informations et source</h3>
        <p class="source-note">${esc(ev.sourceNote || 'Informations à confirmer auprès de l’organisateur.')}</p>
        ${ev.officialUrl ? `<p><a class="source-link" href="${esc(ev.officialUrl)}" target="_blank" rel="noopener noreferrer">Consulter la source officielle : ${esc(ev.sourceLabel || 'En savoir plus')} ↗</a></p>` : ''}
        <h3>Conditions d’accès</h3>
        <ul class="conditions">${conditions.map(c => `<li>${esc(c)}</li>`).join('')}</ul>

        <div class="detail-actions">
          ${isBookable(ev)
            ? `<a class="btn btn-primary btn-lg" href="reservation.html?event=${ev.id}">Réserver cet événement</a>`
            : `<button class="btn btn-lg" type="button" disabled>${av === 'past' ? 'Événement terminé' : 'Complet'}</button>`}
        </div>
      </div>
    </div>`;
    openModal(html, { label: 'Détails : ' + ev.title, className: 'modal-wide' });
  }

  /* ----- Paramètres d'URL (?cat=, ?q=, ?event=) ----- */
  const params = new URLSearchParams(location.search);
  if (params.get('cat') && CATEGORIES.some(c => c.id === params.get('cat'))) fCat.value = params.get('cat');
  if (params.get('q')) search.value = params.get('q');

  render();

  const openId = params.get('event');
  if (openId && getEvent(openId)) openDetails(openId);
})();