'use strict';
/* =====================================================================
   EventPass — Programme (filtre par mois), FAQ accordéon, formulaire
   de contact (validation + confirmation locale)
   ===================================================================== */
(function () {
  const $ = id => document.getElementById(id);

  /* ---------- Programme : liste chronologique groupée par mois ---------- */
  const monthSel = $('month');
  const programEl = $('program');
  const countEl = $('program-count');
  const events = [...EVENTS].sort((a, b) => a.start - b.start);

  const monthKey = ts => { const d = new Date(ts); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
  const monthLabel = key => {
    const [y, m] = key.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  };

  const months = [...new Set(events.map(e => monthKey(e.start)))];
  monthSel.insertAdjacentHTML('beforeend', months.map(k => {
    const n = events.filter(e => monthKey(e.start) === k).length;
    return `<option value="${k}">${monthLabel(k)} (${n})</option>`;
  }).join(''));

  function renderProgram() {
    const key = monthSel.value;
    const list = key ? events.filter(e => monthKey(e.start) === key) : events;
    countEl.textContent = `${list.length} événement${plural(list.length, '', 's')} ${key ? 'en ' + monthLabel(key) : 'au programme'}`;

    if (!list.length) {
      programEl.innerHTML = `<div class="empty" role="status"><span class="empty-icon" aria-hidden="true">${icon('calendar')}</span><h3>Aucun événement ce mois-ci</h3></div>`;
      return;
    }

    const groups = {};
    list.forEach(ev => { (groups[monthKey(ev.start)] = groups[monthKey(ev.start)] || []).push(ev); });

    programEl.innerHTML = Object.keys(groups).map(k => `
      <div class="month-group">
        <h3>${monthLabel(k)}</h3>
        <ul class="program-items">
          ${groups[k].map(item).join('')}
        </ul>
      </div>`).join('');
  }

  function item(ev) {
    const cat = catOf(ev.category);
    const av = availability(ev);
    const d = new Date(ev.start);
    return `
    <li class="program-item" data-cat="${ev.category}">
      <div class="date-block" aria-hidden="true">
        <span class="d-day">${d.getDate()}</span>
        <span class="d-mon">${d.toLocaleDateString('fr-FR', { month: 'short' })}</span>
      </div>
      <div class="program-main">
        <h4>${esc(ev.title)}</h4>
        <p><span aria-hidden="true">${icon('clock')}</span> ${esc(ev.dateLabel || fmtDate(ev.start))} · ${esc(ev.timeLabel || 'Horaires à confirmer')} &nbsp;·&nbsp; <span aria-hidden="true">${icon('pin')}</span> ${esc(ev.city)} — ${esc(ev.venue)}</p>
      </div>
      <div class="program-side">
        <div class="row">
          <span class="badge badge-cat">${cat.icon} ${esc(cat.single)}</span>
          <span class="badge badge-${av}">${AVAIL_LABEL[av]}</span>
        </div>
        ${isBookable(ev)
          ? `<a class="btn btn-outline btn-sm" href="reservation.html?event=${ev.id}">Réserver</a>`
          : `<a class="btn btn-outline btn-sm" href="evenements.html?event=${ev.id}">Détails</a>`}
      </div>
    </li>`;
  }

  monthSel.addEventListener('change', renderProgram);
  renderProgram();

  /* ---------- FAQ : accordéon accessible ---------- */
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const open = !item.classList.contains('open');
      item.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- Formulaire de contact ---------- */
  const form = $('contact-form');
  const message = $('c-message');
  const counter = $('c-count');
  const okBox = $('contact-ok');
  const MIN_MSG = 20;

  const rules = {
    'c-name': V.name('Le nom'),
    'c-email': V.email,
    'c-subject': V.required('Le sujet'),
    'c-message': V.min(MIN_MSG, 'Le message')
  };
  liveValidation(form, rules);

  message.addEventListener('input', () => {
    const len = message.value.trim().length;
    counter.textContent = len >= MIN_MSG ? `${len} caractères` : `${len} / ${MIN_MSG} caractères minimum`;
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    okBox.hidden = true;
    if (!validateForm(form, rules)) {
      toast('Veuillez corriger les champs signalés en rouge.', 'bad');
      return;
    }
    const ref = 'MSG-' + Date.now().toString(36).toUpperCase().slice(-6);
    const saved = Store.read(KEYS.messages, []);
    saved.push({
      ref,
      name: $('c-name').value.trim(),
      email: $('c-email').value.trim(),
      subject: $('c-subject').value,
      message: message.value.trim(),
      createdAt: Date.now()
    });
    Store.write(KEYS.messages, saved);

    $('contact-ok-text').textContent = ` Référence ${ref}. Il n’a pas été envoyé par email : ce projet fonctionne sans serveur.`;
    okBox.hidden = false;
    form.reset();
    form.querySelectorAll('.field.invalid').forEach(f => clearFieldError(f.querySelector('input,select,textarea')));
    counter.textContent = `0 / ${MIN_MSG} caractères minimum`;
    okBox.focus();
    toast('Message enregistré localement.', 'ok');
  });
})();
