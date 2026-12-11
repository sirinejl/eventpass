'use strict';
/* =====================================================================
   EventPass — Mes billets : liste depuis LocalStorage, recherche par
   référence, billet imprimable avec QR code, annulation avec confirmation
   ===================================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const listEl = $('ticket-list');
  const emptyZone = $('empty-zone');
  const countEl = $('list-count');
  const search = $('ref-search');

  /* ----- Statistiques ----- */
  function renderStats(bookings) {
    $('stat-bookings').textContent = bookings.length;
    $('stat-tickets').textContent = bookings.reduce((s, b) => s + b.qty, 0);
    $('stat-spent').textContent = fmtTND(round2(bookings.reduce((s, b) => s + b.total, 0)));
  }

  /* ----- Liste ----- */
  function render() {
    const all = getBookings().sort((a, b) => b.createdAt - a.createdAt);
    renderStats(all);
    updateBadge();

    const q = search.value.trim().toUpperCase().replace(/\s+/g, '');
    const shown = q ? all.filter(b => b.ref.includes(q)) : all;

    if (!all.length) {
      countEl.textContent = '';
      listEl.innerHTML = '';
      emptyZone.innerHTML = `
        <div class="empty">
          <span class="empty-icon" aria-hidden="true">${icon('ticket')}</span>
          <h2>Vous n’avez pas encore de billet</h2>
          <p>Réservez un événement pour générer votre premier billet numérique.</p>
          <div style="display:flex;gap:.7rem;justify-content:center;flex-wrap:wrap">
            <a class="btn btn-primary" href="evenements.html">Découvrir les événements</a>
            <button class="btn btn-outline" type="button" id="load-demo">Charger des billets de démonstration</button>
          </div>
        </div>`;
      return;
    }

    if (!shown.length) {
      countEl.textContent = '';
      listEl.innerHTML = '';
      emptyZone.innerHTML = `
        <div class="empty" role="status">
          <span class="empty-icon" aria-hidden="true">${icon('search')}</span>
          <h2>Aucune référence ne correspond</h2>
          <p>Vérifiez la référence saisie (format EP-XXXXXX).</p>
          <button class="btn btn-primary" type="button" id="clear-search">Effacer la recherche</button>
        </div>`;
      return;
    }

    emptyZone.innerHTML = '';
    countEl.textContent = `${shown.length} réservation${plural(shown.length, '', 's')} affichée${plural(shown.length, '', 's')}` +
      (shown.length !== all.length ? ` sur ${all.length}` : '');
    listEl.innerHTML = shown.map(card).join('');
  }

  function card(b) {
    const cat = catOf(b.eventCategory);
    const past = b.eventStart <= Date.now();
    return `
    <li class="ticket-card" data-cat="${b.eventCategory}">
      <div class="tc-band" aria-hidden="true">${cat.icon}</div>
      <div class="tc-main">
        <p class="tc-ref">${esc(b.ref)}</p>
        <h3>${esc(b.eventTitle)}
          ${past ? '<span class="badge badge-past">Terminé</span>' : '<span class="badge badge-ok">Valide</span>'}
          ${b.demo ? '<span class="badge badge-demo">Démo</span>' : ''}
        </h3>
        <ul class="tc-meta">
          <li><span aria-hidden="true">${icon('calendar')}</span> ${fmtShortDate(b.eventStart)} · ${fmtTime(b.eventStart)}</li>
          <li><span aria-hidden="true">${icon('pin')}</span> ${esc(b.city)}</li>
          <li><span aria-hidden="true">${icon('ticket')}</span> ${esc(tierLabel(b.tier))} × ${b.qty}</li>
          <li><span aria-hidden="true">${icon('user')}</span> ${esc(b.firstName)} ${esc(b.lastName)}</li>
        </ul>
      </div>
      <div class="tc-side">
        <p class="tc-total">${b.total === 0 ? 'Gratuit' : fmtTND(b.total)}</p>
        <div class="tc-actions">
          <button class="btn btn-primary btn-sm" type="button" data-view="${esc(b.ref)}">Voir / imprimer</button>
          ${past ? '' : `<button class="btn btn-outline btn-sm danger" type="button" data-cancel="${esc(b.ref)}">Annuler</button>`}
        </div>
      </div>
    </li>`;
  }

  /* ----- Billet numérique ----- */
  function ticketHTML(b) {
    const cat = catOf(b.eventCategory);
    const label = tierLabel(b.tier);
    return `
    <article class="ticket" data-cat="${b.eventCategory}">
      <header class="ticket-head">
        <span class="ticket-brand">Event<b>Pass</b></span>
        <span class="ticket-kind">${esc(label)} × ${b.qty}</span>
      </header>
      <div class="ticket-main">
        <div class="ticket-info">
          <p class="ticket-cat">${cat.icon} ${esc(cat.single)}</p>
          <h2 class="ticket-title">${esc(b.eventTitle)}</h2>
          <dl class="ticket-grid">
            <div><dt>Date</dt><dd>${fmtDate(b.eventStart)}</dd></div>
            <div><dt>Heure</dt><dd>${fmtTime(b.eventStart)}</dd></div>
            <div><dt>Lieu</dt><dd>${esc(b.venue)}</dd></div>
            <div><dt>Participant</dt><dd>${esc(b.firstName)} ${esc(b.lastName)}</dd></div>
            <div><dt>Catégorie</dt><dd>${esc(label)}</dd></div>
            <div><dt>Quantité</dt><dd>${b.qty} place${plural(b.qty, '', 's')}</dd></div>
          </dl>
        </div>
        <div class="ticket-stub">
          <div class="qr" data-qr="${esc(b.ref)}"></div>
          <p class="ticket-ref-label">Référence</p>
          <p class="ticket-ref">${esc(b.ref)}</p>
        </div>
      </div>
      <footer class="ticket-foot">Billet fictif — projet pédagogique. Non valable pour un accès réel. Le QR code contient uniquement la référence.</footer>
    </article>
    <div class="ticket-modal-actions no-print">
      <button class="btn btn-primary" type="button" data-print>${icon('print')} Imprimer le billet</button>
    </div>`;
  }

  function openTicket(ref) {
    const b = getBookings().find(x => x.ref === ref);
    if (!b) return;
    const m = openModal(ticketHTML(b), { label: 'Billet ' + b.ref, className: 'modal-wide', focus: '[data-print]' });
    renderQR(m.body.querySelector('[data-qr]'), b.ref);
    m.body.querySelector('[data-print]').addEventListener('click', () => {
      document.body.classList.add('print-mode');
      window.addEventListener('afterprint', () => document.body.classList.remove('print-mode'), { once: true });
      window.print();
    });
  }

  /* ----- Annulation (avec confirmation) ----- */
  async function cancelBooking(ref) {
    const bookings = getBookings();
    const b = bookings.find(x => x.ref === ref);
    if (!b) return;
    const ok = await confirmDialog({
      title: 'Annuler cette réservation ?',
      message: `La réservation ${b.ref} (${b.qty} billet${plural(b.qty, '', 's')} pour « ${b.eventTitle} ») sera supprimée et les places seront remises en vente.`,
      confirmText: 'Oui, annuler', cancelText: 'Garder', danger: true
    });
    if (!ok) return;
    saveBookings(bookings.filter(x => x.ref !== ref));
    const ev = getEvent(b.eventId);
    if (ev) changeSeats(ev, b.qty);
    toast(`Réservation ${b.ref} annulée.`, 'ok');
    render();
  }

  /* ----- Jeu de données de démonstration ----- */
  function loadDemo() {
    const tiers = ['etudiant', 'vip', 'standard'];
    const samples = EVENTS.filter(isBookable).slice(0, 3).map((ev, i) => (
      { id: ev.id, tier: tiers[i], qty: i === 1 ? 2 : 1 }
    ));
    samples.forEach(s => {
      const ev = getEvent(s.id);
      if (!ev || !isBookable(ev) || s.qty > remainingSeats(ev)) return;
      commitBooking(ev, buildBooking(ev, {
        tier: s.tier, qty: s.qty, promo: null, demo: true,
        firstName: 'Visiteur', lastName: 'Démo', email: 'demo@eventpass.tn'
      }));
    });
    search.value = '';
    toast('Billets de démonstration ajoutés.', 'ok');
    render();
  }

  /* ----- Écouteurs ----- */
  search.addEventListener('input', render);
  document.addEventListener('click', e => {
    const view = e.target.closest('[data-view]');
    if (view) { openTicket(view.dataset.view); return; }
    const cancel = e.target.closest('[data-cancel]');
    if (cancel) { cancelBooking(cancel.dataset.cancel); return; }
    if (e.target.closest('#load-demo')) { loadDemo(); return; }
    if (e.target.closest('#clear-search')) { search.value = ''; render(); search.focus(); }
  });

  render();

  // Ouverture automatique du billet après une réservation (?ref=EP-XXXXXX)
  const ref = new URLSearchParams(location.search).get('ref');
  if (ref) openTicket(ref.toUpperCase());
})();