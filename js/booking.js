'use strict';
/* =====================================================================
   EventPass — Réservation : contrôle des places, calcul des montants,
   code promo, validation, enregistrement local
   ===================================================================== */
(function () {
  const $ = id => document.getElementById(id);
  const form = $('booking-form');
  const selEvent = $('event');
  const tiersEl = $('tiers');
  const qtyInput = $('qty');
  const qtyMinus = $('qty-minus');
  const qtyPlus = $('qty-plus');
  const qtyHint = $('qty-hint');
  const promoInput = $('promo');
  const promoBtn = $('promo-apply');
  const promoMsg = $('promo-msg');
  const preview = $('event-preview');
  const submitBtn = $('submit-btn');
  const layout = $('booking-layout');
  const success = $('success');
  const sum = {
    event: $('sum-event'), date: $('sum-date'), tier: $('sum-tier'), qty: $('sum-qty'),
    unit: $('sum-unit'), sub: $('sum-sub'), disc: $('sum-disc'), discRow: $('sum-disc-row'),
    total: $('sum-total'), seats: $('sum-seats')
  };

  const state = { tier: 'standard', qty: 1, promo: null };
  const sortedEvents = [...EVENTS].sort((a, b) => a.start - b.start);

  const current = () => getEvent(selEvent.value);
  const maxQty = ev => Math.max(0, Math.min(MAX_QTY, ev ? remainingSeats(ev) : 0));

  /* ----- Liste des événements ----- */
  function fillEvents(selectedId) {
    selEvent.innerHTML = sortedEvents.map(ev => {
      const av = availability(ev);
      const suffix = av === 'full' ? ' — COMPLET' : av === 'past' ? ' — terminé' : '';
      return `<option value="${ev.id}" ${isBookable(ev) ? '' : 'disabled'}>${esc(ev.title)} — ${fmtShortDate(ev.start)} (${esc(ev.city)})${suffix}</option>`;
    }).join('');
    const wanted = getEvent(selectedId);
    const fallback = sortedEvents.find(isBookable);
    const chosen = wanted && isBookable(wanted) ? wanted : fallback;
    if (chosen) selEvent.value = String(chosen.id);
  }

  /* ----- Aperçu et catégories de billet ----- */
  function renderPreview() {
    const ev = current();
    if (!ev) { preview.innerHTML = '<p>Aucun événement disponible à la réservation.</p>'; return; }
    const cat = catOf(ev.category);
    const rem = remainingSeats(ev);
    preview.setAttribute('data-cat', ev.category);
    preview.innerHTML = `
      <span class="thumb" aria-hidden="true">${cat.icon}</span>
      <div>
        <p class="ep-title">${esc(ev.title)}</p>
        <p class="ep-meta">${fmtDate(ev.start)} · ${fmtTime(ev.start)} · ${esc(ev.venue)}</p>
        <p class="ep-meta">${rem} place${plural(rem, '', 's')} restante${plural(rem, '', 's')} sur ${ev.capacity}</p>
      </div>`;
  }

  function renderTiers() {
    const ev = current();
    if (!ev) { tiersEl.innerHTML = ''; return; }
    if (ev.price === 0) state.tier = 'standard';
    tiersEl.innerHTML = TICKET_TYPES.map(t => {
      const disabled = ev.price === 0 && t.id !== 'standard';
      const desc = ev.price === 0 ? (t.id === 'standard' ? 'Entrée libre' : 'Non applicable') : t.desc;
      return `
      <label class="tier${disabled ? ' is-disabled' : ''}">
        <input type="radio" name="tier" value="${t.id}" ${state.tier === t.id ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
        <span class="tier-body">
          <strong>${t.label}</strong>
          <span class="tier-price">${priceLabel(ticketPrice(ev, t.id))}</span>
          <small>${desc}</small>
        </span>
      </label>`;
    }).join('');
  }

  /* ----- Quantité ----- */
  function syncQty() {
    const ev = current();
    const max = maxQty(ev);
    state.qty = max === 0 ? 0 : Math.min(Math.max(state.qty, 1), max);
    qtyInput.max = String(Math.max(1, max));
    qtyInput.value = state.qty || 1;
    qtyMinus.disabled = max === 0 || state.qty <= 1;
    qtyPlus.disabled = max === 0 || state.qty >= max;
    qtyInput.disabled = max === 0;
    submitBtn.disabled = max === 0;
    if (ev) {
      const rem = remainingSeats(ev);
      qtyHint.textContent = max === 0
        ? 'Plus aucune place disponible pour cet événement.'
        : `Il reste ${rem} place${plural(rem, '', 's')} — maximum ${max} par réservation.`;
    }
  }

  /* ----- Montants ----- */
  function totals() {
    const ev = current();
    const unit = ev ? ticketPrice(ev, state.tier) : 0;
    const subtotal = round2(unit * state.qty);
    const discount = state.promo && ev && ev.price > 0 ? round2(subtotal * state.promo.percent / 100) : 0;
    return { ev, unit, subtotal, discount, total: round2(subtotal - discount) };
  }

  function renderSummary() {
    const t = totals();
    const ev = t.ev;
    if (!ev) return;
    const free = ev.price === 0;
    sum.event.textContent = ev.title;
    sum.date.textContent = `${fmtShortDate(ev.start)} · ${fmtTime(ev.start)}`;
    sum.tier.textContent = tierLabel(state.tier);
    sum.qty.textContent = state.qty;
    sum.unit.textContent = priceLabel(t.unit);
    sum.sub.textContent = free ? 'Gratuit' : fmtTND(t.subtotal);
    sum.discRow.hidden = t.discount === 0;
    sum.disc.textContent = t.discount ? `− ${fmtTND(t.discount)}${state.promo ? ' (' + state.promo.code + ')' : ''}` : '';
    sum.total.textContent = free ? 'Gratuit' : fmtTND(t.total);
    sum.seats.textContent = remainingSeats(ev);
  }

  function refresh() {
    renderPreview();
    renderTiers();
    syncQty();
    renderSummary();
  }

  /* ----- Code promotionnel ----- */
  function setPromoMsg(text, kind) {
    promoMsg.textContent = text;
    promoMsg.className = 'promo-msg' + (kind ? ' ' + kind : '');
  }
  function applyPromo() {
    const code = promoInput.value.trim().toUpperCase();
    if (!code) { setPromoMsg('Saisissez un code promotionnel.', 'bad'); return; }
    const found = PROMO_CODES[code];
    if (!found) { state.promo = null; setPromoMsg('Code invalide ou expiré.', 'bad'); renderSummary(); return; }
    const ev = current();
    if (ev && ev.price === 0) { state.promo = null; setPromoMsg('Aucune réduction possible sur un événement gratuit.', 'warn'); renderSummary(); return; }
    state.promo = { code, percent: found.percent, label: found.label };
    setPromoMsg(`Code ${code} appliqué : ${found.label} sur le sous-total.`, 'ok');
    renderSummary();
  }

  /* ----- Écouteurs ----- */
  selEvent.addEventListener('change', () => {
    state.qty = Math.max(state.qty, 1);
    refresh();
    history.replaceState(null, '', '?event=' + selEvent.value);
  });
  tiersEl.addEventListener('change', e => {
    if (e.target.name === 'tier') { state.tier = e.target.value; renderSummary(); }
  });
  qtyMinus.addEventListener('click', () => { state.qty -= 1; syncQty(); renderSummary(); });
  qtyPlus.addEventListener('click', () => { state.qty += 1; syncQty(); renderSummary(); });
  qtyInput.addEventListener('input', () => {
    const v = parseInt(qtyInput.value, 10);
    if (!Number.isNaN(v)) { state.qty = v; syncQty(); renderSummary(); }
  });
  qtyInput.addEventListener('blur', () => { syncQty(); renderSummary(); });

  promoBtn.addEventListener('click', applyPromo);
  promoInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyPromo(); } });
  promoInput.addEventListener('input', () => {
    if (state.promo) { state.promo = null; renderSummary(); }
    setPromoMsg('', '');
  });

  /* ----- Validation ----- */
  const rules = {
    event: (v, input) => {
      const ev = getEvent(v);
      if (!ev) return 'Choisissez un événement.';
      return isBookable(ev) ? '' : 'Cet événement n’est plus disponible à la réservation.';
    },
    firstName: V.name('Le prénom'),
    lastName: V.name('Le nom'),
    email: V.email,
    phone: V.phone,
    qty: () => {
      const ev = current();
      const max = maxQty(ev);
      if (max === 0) return 'Plus aucune place disponible.';
      if (!Number.isInteger(state.qty) || state.qty < 1) return 'La quantité minimale est de 1 billet.';
      if (state.qty > max) return `Quantité maximale : ${max} billet${plural(max, '', 's')}.`;
      return '';
    },
    accept: V.checked('Vous devez accepter les conditions pour continuer.')
  };
  liveValidation(form, rules);

  /* ----- Envoi ----- */
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validateForm(form, rules)) {
      toast('Veuillez corriger les champs signalés en rouge.', 'bad');
      return;
    }
    const ev = current();

    // Re-contrôle des places au moment de la confirmation
    if (!isBookable(ev) || state.qty > remainingSeats(ev)) {
      toast('Les places disponibles ont changé : vérifiez la quantité.', 'bad');
      refresh();
      return;
    }

    const t = totals();
    const ok = await confirmDialog({
      title: 'Confirmer la réservation ?',
      message: `${state.qty} billet${plural(state.qty, '', 's')} ${tierLabel(state.tier)} pour « ${ev.title} » — total : ${ev.price === 0 ? 'Gratuit' : fmtTND(t.total)}. Aucun paiement réel ne sera effectué.`,
      confirmText: 'Oui, confirmer'
    });
    if (!ok) return;

    const booking = buildBooking(ev, {
      tier: state.tier, qty: state.qty, promo: state.promo,
      firstName: $('firstName').value.trim(),
      lastName: $('lastName').value.trim(),
      email: $('email').value.trim(),
      phone: $('phone').value.trim()
    });
    commitBooking(ev, booking);
    showSuccess(booking, ev);
  });

  function showSuccess(b, ev) {
    layout.hidden = true;
    success.hidden = false;
    $('success-text').textContent =
      `Merci ${b.firstName} ! Vos ${b.qty} place${plural(b.qty, '', 's')} pour « ${b.eventTitle} » ${plural(b.qty, 'est réservée', 'sont réservées')}.`;
    $('success-ref').textContent = b.ref;
    $('success-detail').textContent =
      `${fmtDate(b.eventStart)} à ${fmtTime(b.eventStart)} · ${b.venue} · Total : ${b.total === 0 ? 'Gratuit' : fmtTND(b.total)} · ` +
      `${remainingSeats(ev)} place${plural(remainingSeats(ev), '', 's')} restante${plural(remainingSeats(ev), '', 's')} pour cet événement.`;
    $('success-ticket').href = 'mes-billets.html?ref=' + encodeURIComponent(b.ref);
    toast('Réservation enregistrée localement.', 'ok');
    success.scrollIntoView({ behavior: 'smooth', block: 'start' });
    success.focus({ preventScroll: true });
  }

  /* ----- Initialisation ----- */
  fillEvents(new URLSearchParams(location.search).get('event'));
  refresh();
})();
