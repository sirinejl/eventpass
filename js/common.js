'use strict';

const KEYS = {
  bookings: 'eventpass.bookings', // les réservations
  seats: 'eventpass.seats',       // les places restantes
  messages: 'eventpass.messages'  // les messages de contact
};

/* ---------- Stockage local (LocalStorage) ---------- */
// MOTS: sauvegarder, lire, écrire, enregistrer, localStorage, mémoire du navigateur
const Store = {
  // Lire une donnée. Si rien ou erreur -> on renvoie "fallback" (valeur par défaut).
  read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  },
  // Écrire une donnée. Renvoie true si ça a marché, false sinon.
  write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }
};

// MOTS: réservations, billets, liste, lire, sauvegarder
function getBookings() { return Store.read(KEYS.bookings, []); }       // donne toutes les réservations
function saveBookings(list) { return Store.write(KEYS.bookings, list); } // enregistre la liste

/* ---------- Accès aux données ---------- */
// MOTS: catégorie, trouver, événement, chercher par id
function catOf(id) { return CATEGORIES.find(c => c.id === id) || CATEGORIES[0]; } // trouve la catégorie (sinon la 1ère)
function getEvent(id) { return EVENTS.find(e => e.id === Number(id)); }          // trouve un événement par son numéro

// MOTS: fin, durée, terminé, multi-jours
/** Fin d'un événement : champ « end » (événements sur plusieurs jours) ou début + durée. */
function endOf(ev) { return ev.end || ev.start + (ev.durationH || 0) * 3600000; } // 3600000 ms = 1 heure

// MOTS: à venir, futur, compte à rebours, prochains
/** Événements qui n'ont pas encore commencé (compte à rebours). */
function upcomingEvents() {
  const now = Date.now();
  return EVENTS.filter(e => e.start > now).sort((a, b) => a.start - b.start); // triés du plus proche au plus loin
}
// MOTS: en cours, actuels, accueil, carrousel
/** Événements en cours ou à venir (accueil, carrousel). */
function currentEvents() {
  const now = Date.now();
  return EVENTS.filter(e => endOf(e) > now).sort((a, b) => a.start - b.start); // pas encore finis
}

/* ---------- placesrestantes (stockées localement) ---------- */
// MOTS: places, restantes, stock, capacité, diminuer, augmenter
// Donne le nombre de places libres (valeur sauvegardée, sinon valeur de départ).
function remainingSeats(ev) {
  const map = Store.read(KEYS.seats, {});
  return typeof map[ev.id] === 'number' ? map[ev.id] : ev.remaining;
}
// Ajoute ou enlève des places (delta = -2 => 2 places vendues). Reste entre 0 et la capacité.
function changeSeats(ev, delta) {
  const map = Store.read(KEYS.seats, {});
  const next = Math.max(0, Math.min(ev.capacity, remainingSeats(ev) + delta));
  map[ev.id] = next;
  Store.write(KEYS.seats, map);
  return next;
}

// MOTS: disponible, complet, terminé, dernières places, statut
/** 'ok' | 'low' | 'full' | 'past' */
function availability(ev) {
  if (endOf(ev) <= Date.now()) return 'past';  // fini
  const rem = remainingSeats(ev);
  if (rem <= 0) return 'full';                 // plus de place
  if (rem <= Math.max(5, Math.round(ev.capacity * 0.1))) return 'low'; // peu de places (moins de 10 % ou 5)
  return 'ok';                                 // tout va bien
}
const AVAIL_LABEL = { ok: 'Disponible', low: 'Dernières places', full: 'Complet', past: 'Terminé' };
// MOTS: réservable, peut réserver, oui/non
function isBookable(ev) { const a = availability(ev); return a === 'ok' || a === 'low'; }

/* ---------- Prix et montants ---------- */
// MOTS: prix, argent, arrondir, tarif, gratuit, TND, dinar
function round2(n) { return Math.round(n * 100) / 100; } // arrondi à 2 chiffres après la virgule
// Prix d'un billet = prix de base x coefficient du type de billet (factor). Gratuit => 0.
function ticketPrice(ev, tierId) {
  if (ev.price === 0) return 0;
  const t = TICKET_TYPES.find(x => x.id === tierId) || TICKET_TYPES[0];
  return round2(ev.price * t.factor);
}
// Écrit un montant joli : 1 250,00 TND
function fmtTND(n) {
  return n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TND';
}
function priceLabel(n) { return n === 0 ? 'Gratuit' : fmtTND(n); }

/* ---------- Dates ---------- */
// MOTS: date, heure, format, jour, mois, écrire la date
const pad = n => String(n).padStart(2, '0'); // 5 -> "05"
// "Samedi 12 avril 2026"
function fmtDate(ts) {
  const s = new Date(ts).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return s.charAt(0).toUpperCase() + s.slice(1); // 1ère lettre en majuscule
}
// "12 avr. 2026"
function fmtShortDate(ts) {
  return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}
// "20:30"
function fmtTime(ts) {
  return new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}
// Pour les champs <input type="date"> : "2026-04-12"
function toInputDate(ts) {
  const d = new Date(ts);
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
function fromInputDate(str) { return new Date(str + 'T00:00:00').getTime(); } // l'inverse

/* ---------- Utilitaires ---------- */
// MOTS: sécurité, échapper, html, texte sûr, XSS
// Remplace les caractères dangereux (< > & " ') pour ne pas casser la page.
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}
// MOTS: recherche, minuscule, accents, comparer texte
// Texte en minuscules et sans accents : "Été" -> "ete" (utile pour la barre de recherche).
function norm(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
// MOTS: pluriel, s, un ou plusieurs
function plural(n, one, many) { return n > 1 ? many : one; }

// MOTS: référence, code billet, numéro unique, aléatoire
/** Référence de billet unique, ex. EP-7K3M9Q */
function generateRef() {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sans I, L, O, 0, 1 (évite les confusions)
  const existing = new Set(getBookings().map(b => b.ref));
  let ref;
  do { // on recommence tant que le code existe déjà
    ref = 'EP-' + Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
  } while (existing.has(ref));
  return ref;
}

/* ---------- Réservations ---------- */
// MOTS: réserver, acheter, billet, total, promo, réduction, remise, commande
// Fabrique l'objet "réservation" (rien n'est sauvegardé ici).
// o = choix du client : tier (type de billet), qty (quantité), promo, nom, email...
function buildBooking(ev, o) {
  const unit = ticketPrice(ev, o.tier);                 // prix d'un billet
  const subtotal = round2(unit * o.qty);                // prix avant réduction
  const discount = o.promo && ev.price > 0 ? round2(subtotal * o.promo.percent / 100) : 0; // réduction en TND
  return {
    ref: generateRef(),
    eventId: ev.id, eventTitle: ev.title, eventStart: ev.start, eventCategory: ev.category,
    city: ev.city, venue: ev.venue,
    tier: o.tier, qty: o.qty, unit, subtotal, discount,
    promoCode: o.promo ? o.promo.code : null,
    total: round2(subtotal - discount),                 // à payer
    firstName: o.firstName, lastName: o.lastName, email: o.email, phone: o.phone || '',
    createdAt: Date.now(), demo: !!o.demo
  };
}
// MOTS: confirmer, valider la réservation, enregistrer, mettre à jour places
// Enregistre la réservation + retire les places + met à jour le badge du menu.
function commitBooking(ev, booking) {
  const list = getBookings();
  list.push(booking);
  saveBookings(list);
  changeSeats(ev, -booking.qty);
  updateBadge();
}
// MOTS: type de billet, tarif, libellé (standard, VIP...)
function tierLabel(id) { return (TICKET_TYPES.find(t => t.id === id) || TICKET_TYPES[0]).label; }

/* ---------- Carte d'événement (style billetterie : grande image, date, « Présenté par ») ---------- */
// MOTS: en direct, maintenant, en cours
function isLive(ev) { const n = Date.now(); return ev.start <= n && endOf(ev) > n; }
// MOTS: organisateur, présenté par, source, fictif
/** Organisateur affiché : champ « organizer » si renseigné, sinon la source (réel) ou EventPass (fictif). */
function presenterLabel(ev) {
  if (ev.organizer) return 'Présenté par ' + ev.organizer;
  if (ev.fictive) return 'Événement fictif · EventPass';
  return 'Source : ' + (ev.sourceLabel || 'à confirmer');
}
// MOTS: étiquette, badge, statut, terminé, complet, en cours
function statusBadge(ev, av) {
  if (av === 'past') return { cls: 'past', txt: 'Terminé' };
  if (av === 'full') return { cls: 'full', txt: 'Complet' };
  if (av === 'low') return { cls: 'low', txt: 'Dernière chance' };
  if (isLive(ev)) return { cls: 'live', txt: 'En cours' };
  return null; // pas de badge
}
// MOTS: carte, affichage, vignette, html, image, bouton réserver, détails
// Fabrique le HTML d'une carte d'événement (image, date, lieu, places, prix, boutons).
function eventCard(ev) {
  const cat = catOf(ev.category);
  const av = availability(ev);
  const rem = remainingSeats(ev);
  const st = statusBadge(ev, av);
  const d = new Date(ev.start);
  const day = d.getDate();
  const mon = d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '');
  const weekday = d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '');
  // Texte sous la carte : nombre de places
  const seatsText = av === 'past' ? 'Événement terminé'
    : av === 'full' ? 'Plus aucune place'
    : `${rem} place${plural(rem, '', 's')} restante${plural(rem, '', 's')}`;
  // Bouton : "Réserver" si possible, sinon bouton grisé
  const action = isBookable(ev)
    ? `<a class="btn btn-primary btn-sm" href="reservation.html?event=${ev.id}">Réserver</a>`
    : `<button class="btn btn-sm" type="button" disabled>${av === 'past' ? 'Terminé' : 'Complet'}</button>`;
  const price = ev.price === 0 ? '<strong>Gratuit</strong>' : `<small>dès</small> <strong>${fmtTND(ev.price)}</strong>`;
  return `
  <article class="card card-ev" data-cat="${ev.category}">
    <div class="card-cover">
      <img src="${ev.image || 'assets/exhibition.webp'}" data-event-id="${ev.id}" alt="Photo — ${esc(ev.title)}" loading="lazy" width="720" height="450" style="object-position:${ev.imagePos || 'center'}" onerror="this.onerror=null;this.src='${ev.fallbackImage || 'assets/exhibition.webp'}';window.EventPhotos&&EventPhotos.upgrade(this)">
      <div class="date-chip" aria-label="${esc(fmtDate(ev.start))}"><span class="date-weekday">${esc(weekday)}</span><b>${day}</b><span class="date-month">${esc(mon)}</span></div>
      ${st ? `<span class="status-badge status-${st.cls}">${st.txt}</span>` : ''}
      <span class="card-image-label">${ev.fictive ? 'Événement fictif' : ''}</span>${ev.imageCredit ? `<span class="photo-credit">${esc(ev.imageCredit)}</span>` : ''}
    </div>
    <div class="card-body">
      <p class="card-cat">${esc(cat.single)}</p>
      <h3 class="card-title">${esc(ev.title)}</h3>
      <ul class="card-meta">
        <li><span aria-hidden="true">${icon('calendar')}</span> ${esc(ev.dateLabel || fmtShortDate(ev.start))}</li>
        <li><span aria-hidden="true">${icon('pin')}</span> ${esc(ev.venue ? ev.venue + ' · ' + ev.city : ev.city)}</li>
        <li><span aria-hidden="true">${icon('users')}</span> ${seatsText}</li>
      </ul>
      <p class="card-presenter">${esc(presenterLabel(ev))}</p>
      <div class="card-foot">
        <p class="card-price">${price}</p>
        <div class="card-actions">
        
          <a class="btn btn-outline btn-sm" href="evenements.html?event=${ev.id}" data-details="${ev.id}" aria-label="Détails : ${esc(ev.title)}">Détails</a>
          ${action}
        </div>
      </div>
    </div>
  </article>`;
}

/* ---------- Notifications (toasts) ---------- */
// MOTS: message, notification, petit message, succès, erreur, alerte, toast
// Affiche un petit message en bas/haut de l'écran, qui disparaît seul après ~4 secondes.
// type : 'ok' (succès), 'bad' (erreur), 'info'.
function toast(message, type = 'info') {
  let wrap = document.querySelector('.toast-wrap');
  if (!wrap) { // on crée la zone des messages si elle n'existe pas
    wrap = document.createElement('div');
    wrap.className = 'toast-wrap';
    wrap.setAttribute('role', 'status');
    wrap.setAttribute('aria-live', 'polite'); // lecteurs d'écran
    document.body.appendChild(wrap);
  }
  const t = document.createElement('div');
  t.className = 'toast toast-' + type;
  const ic = icon({ ok: 'check', bad: 'alert', info: 'info' }[type] || 'info');
  t.innerHTML = `<span aria-hidden="true">${ic}</span><span>${esc(message)}</span>`;
  wrap.appendChild(t);
  setTimeout(() => { t.classList.add('leaving'); setTimeout(() => t.remove(), 300); }, 4200);
}

/* ---------- Modales ---------- */
// MOTS: popup, fenêtre, modale, ouvrir, fermer, dialogue, clavier, Échap, Tab, focus
let activeModal = null; // la fenêtre actuellement ouverte (une seule à la fois)

// Ouvre une fenêtre popup avec "content" (texte HTML ou élément).
// opts : className, role, label, focus (champ à sélectionner), onClose (action à la fermeture).
// Renvoie un objet avec .close() pour la fermer.
function openModal(content, opts = {}) {
  if (activeModal) activeModal.close();            // ferme l'ancienne
  const previous = document.activeElement;         // on retient où était le curseur
  const backdrop = document.createElement('div');  // fond sombre
  backdrop.className = 'modal-backdrop';

  const modal = document.createElement('div');     // la fenêtre
  modal.className = 'modal' + (opts.className ? ' ' + opts.className : '');
  modal.setAttribute('role', opts.role || 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', opts.label || 'Fenêtre de dialogue');
  modal.tabIndex = -1;

  const closeBtn = document.createElement('button'); // bouton ×
  closeBtn.type = 'button';
  closeBtn.className = 'modal-close no-print';
  closeBtn.setAttribute('aria-label', 'Fermer la fenêtre');
  closeBtn.innerHTML = '&times;';

  const body = document.createElement('div');
  body.className = 'modal-body';
  if (typeof content === 'string') body.innerHTML = content; else body.appendChild(content);

  modal.append(closeBtn, body);
  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);
  document.body.classList.add('modal-open'); // bloque le défilement de la page

  let closed = false;
  const api = {
    el: modal,
    body,
    // Fermer : retire la fenêtre et redonne le focus à l'élément d'avant.
    close() {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKey);
      backdrop.remove();
      document.body.classList.remove('modal-open', 'print-mode');
      activeModal = null;
      if (previous && typeof previous.focus === 'function') previous.focus();
      if (opts.onClose) opts.onClose();
    }
  };

  // Clavier : Échap ferme ; Tab reste DANS la fenêtre (accessibilité).
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); api.close(); return; }
    if (e.key !== 'Tab') return;
    const focusables = [...modal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])')]
      .filter(el => el.offsetParent !== null); // seulement ce qui est visible
    if (!focusables.length) { e.preventDefault(); return; }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  document.addEventListener('keydown', onKey);
  backdrop.addEventListener('mousedown', e => { if (e.target === backdrop) api.close(); }); // clic dehors = fermer
  closeBtn.addEventListener('click', api.close);
  activeModal = api;

  const target = (opts.focus && modal.querySelector(opts.focus)) || closeBtn;
  target.focus();
  return api;
}


// MOTS: confirmer, oui/non, annuler, supprimer, êtes-vous sûr, popup de confirmation
/** Boîte de confirmation : renvoie une Promise<boolean>. */
// Utilisation : const ok = await confirmDialog({ title: '...', message: '...' });  -> true ou false
function confirmDialog({ title = 'Confirmation', message = '', confirmText = 'Confirmer', cancelText = 'Annuler', danger = false } = {}) {
  return new Promise(resolve => {
    let answered = false;
    const wrap = document.createElement('div');
    wrap.className = 'confirm';
    wrap.innerHTML = `
      <h2 class="confirm-title">${esc(title)}</h2>
      <p>${esc(message)}</p>
      <div class="confirm-actions">
        <button type="button" class="btn btn-outline" data-no>${esc(cancelText)}</button>
        <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-yes>${esc(confirmText)}</button>
      </div>`;
    const m = openModal(wrap, {
      label: title, role: 'alertdialog', className: 'modal-sm', focus: '[data-no]',
      // Si on ferme sans répondre (Échap, clic dehors) => "non"
      onClose: () => { if (!answered) { answered = true; resolve(false); } }
    });
    wrap.querySelector('[data-yes]').addEventListener('click', () => { answered = true; resolve(true); m.close(); });
    wrap.querySelector('[data-no]').addEventListener('click', () => m.close());
  });
}



/* ---------- Validation des formulaires ---------- */
// MOTS: formulaire, vérifier, erreur, obligatoire, email, téléphone, nom, règles
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/; // forme : texte@texte.xx

// Chaque règle reçoit la valeur et renvoie '' (ok) ou un message d'erreur.
const V = {
  required: label => v => (v ? '' : `${label} est obligatoire.`),   // champ obligatoire
  name: label => v => {                                              // nom/prénom : lettres seulement
    if (!v) return `${label} est obligatoire.`;
    if (v.length < 2) return `${label} doit contenir au moins 2 caractères.`;
    return /^[\p{L}\s'’-]+$/u.test(v) ? '' : `${label} ne doit contenir que des lettres.`;
  },
  email: v => {                                                      // email valide
    if (!v) return 'L’adresse email est obligatoire.';
    return EMAIL_RE.test(v) ? '' : 'Saisissez une adresse email valide (ex. nom@domaine.tn).';
  },
  phone: v => {                                                      // téléphone tunisien (facultatif)
    if (!v) return '';
    return /^(\+216)?\d{8}$/.test(v.replace(/[\s.-]/g, '')) ? '' : 'Numéro invalide : 8 chiffres attendus (ex. 22 123 456).';
  },
  min: (n, label) => v => {                                          // minimum n caractères
    if (!v) return `${label} est obligatoire.`;
    return v.length < n ? `${label} doit contenir au moins ${n} caractères (${v.length}/${n}).` : '';
  },
  checked: msg => v => (v ? '' : msg)                                // case à cocher obligatoire
};

// MOTS: afficher erreur, rouge, message sous le champ
// Montre le message d'erreur sous le champ et le marque "invalide".
function setFieldError(input, message) {
  const field = input.closest('.field');
  if (!field) return;
  field.classList.add('invalid');
  input.setAttribute('aria-invalid', 'true');
  let err = field.querySelector('.error-msg');
  if (!err) {
    err = document.createElement('p');
    err.className = 'error-msg';
    err.id = (input.id || input.name) + '-error';
    field.appendChild(err);
  }
  err.textContent = message;
  if (input.dataset.baseDesc === undefined) input.dataset.baseDesc = input.getAttribute('aria-describedby') || '';
  input.setAttribute('aria-describedby', (input.dataset.baseDesc + ' ' + err.id).trim());
}

// MOTS: enlever erreur, effacer, champ correct
function clearFieldError(input) {
  const field = input.closest('.field');
  if (!field) return;
  field.classList.remove('invalid');
  input.removeAttribute('aria-invalid');
  const err = field.querySelector('.error-msg');
  if (err) err.textContent = '';
  if (input.dataset.baseDesc !== undefined) {
    if (input.dataset.baseDesc) input.setAttribute('aria-describedby', input.dataset.baseDesc);
    else input.removeAttribute('aria-describedby');
  }
}

// MOTS: vérifier un champ, true/false
// Vérifie UN champ. Renvoie true si correct, false sinon (et affiche l'erreur).
function validateOne(form, id, rules) {
  const input = form.querySelector('#' + id);
  if (!input || !rules[id]) return true;
  const value = input.type === 'checkbox' ? input.checked : input.value.trim();
  const msg = rules[id](value, input);
  if (msg) { setFieldError(input, msg); return false; }
  clearFieldError(input);
  return true;
}

// MOTS: vérifier tout le formulaire, envoyer, submit
// Vérifie TOUS les champs ; met le curseur sur le premier champ faux.
function validateForm(form, rules) {
  let firstInvalid = null;
  Object.keys(rules).forEach(id => {
    if (!validateOne(form, id, rules)) {
      if (!firstInvalid) firstInvalid = form.querySelector('#' + id);
    }
  });
  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}



// MOTS: vérifier en direct, pendant la frappe, en tapant
/** Validation en direct : à la sortie du champ, puis à chaque frappe si en erreur. */
function liveValidation(form, rules) {
  form.addEventListener('focusout', e => {
    if (e.target.id && rules[e.target.id]) validateOne(form, e.target.id, rules);
  });
  const recheck = e => {
    const field = e.target.closest && e.target.closest('.field');
    if (e.target.id && rules[e.target.id] && field && field.classList.contains('invalid')) {
      validateOne(form, e.target.id, rules);
    }
  };
  form.addEventListener('input', recheck);
  form.addEventListener('change', recheck);
}



/* ---------- qrcode ---------- */
// MOTS: qr, code, billet, scanner, image carrée
// Dessine le QR code du billet dans "container". Si la librairie manque -> texte "QR indisponible".
function renderQR(container, text) {
  try {
    if (typeof qrcode !== 'function') throw new Error('qrcode indisponible');
    const qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    container.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    const svg = container.querySelector('svg');
    if (svg) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'QR code du billet ' + text); }
  } catch (e) {
    container.innerHTML = '<span class="qr-fallback">QR indisponible</span>';
  }
}

/* ---------- Mise en page commune : menu, badge, pied de page ---------- */
// MOTS: badge, compteur, panier, nombre de billets, menu
// Met à jour le petit chiffre du menu (total des billets réservés). Caché si 0.
function updateBadge() {
  const badge = document.getElementById('nav-badge');
  if (!badge) return;
  const total = getBookings().reduce((sum, b) => sum + b.qty, 0);
  badge.textContent = total;
  badge.hidden = total === 0;
  badge.setAttribute('aria-label', `${total} billet${plural(total, '', 's')}`);
}

// MOTS: menu, navigation, mobile, burger, page active, année, réinitialiser, reset, démo
// Prépare le menu : bouton burger (mobile), lien de la page active, année du pied de page,
// bouton "Réinitialiser la démo" (efface tout ce qui commence par "eventpass.").
function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { toggle.click(); toggle.focus(); }
    });
  }
  const page = document.body.dataset.page;
  document.querySelectorAll('.nav-link').forEach(a => {
    if (a.dataset.page === page) a.setAttribute('aria-current', 'page'); // souligne la page actuelle
  });
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  const resetBtn = document.getElementById('reset-demo');
  if (resetBtn) {
    resetBtn.addEventListener('click', async () => {
      const ok = await confirmDialog({
        title: 'Réinitialiser la démo ?',
        message: 'Toutes les réservations, places restantes et messages enregistrés dans ce navigateur seront effacés.',
        confirmText: 'Réinitialiser', danger: true
      });
      if (!ok) return;
      try {
        Object.keys(localStorage).filter(k => k.startsWith('eventpass.')).forEach(k => localStorage.removeItem(k));
      } catch (e) { /* stockage indisponible */ }
      location.href = 'index.html';
    });
  }
  updateBadge();
}

// MOTS: démarrer, lancer, au chargement
// On lance le menu seulement dans un navigateur (il y a "document"). Dans Node.js, on saute.
if (typeof document !== 'undefined') initNav();

/* =====================================================================
   COMMONJS — export pour Node.js (require)
   MOTS: commonjs, module.exports, require, export, importer, node
   Dans le navigateur "module" n'existe pas : ce bloc est alors ignoré.
   Exemple : const { fmtTND, norm } = require('./common.commente.js');
   ATTENTION : les fonctions qui utilisent EVENTS, CATEGORIES, TICKET_TYPES, icon,
   localStorage ou document ont besoin du navigateur et des autres fichiers.
   Les fonctions "pures" (round2, fmtTND, esc, norm, plural, pad, dates) marchent en Node.
   ===================================================================== */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    // données / stockage
    KEYS, Store, getBookings, saveBookings,
    // événements & places
    catOf, getEvent, endOf, upcomingEvents, currentEvents,
    remainingSeats, changeSeats, availability, AVAIL_LABEL, isBookable,
    // prix
    round2, ticketPrice, fmtTND, priceLabel,
    // dates
    pad, fmtDate, fmtShortDate, fmtTime, toInputDate, fromInputDate,
    // utilitaires
    esc, norm, plural, generateRef,
    // réservations
    buildBooking, commitBooking, tierLabel,
    // cartes
    isLive, presenterLabel, statusBadge, eventCard,
    // interface
    toast, openModal, confirmDialog,
    // formulaires
    EMAIL_RE, V, setFieldError, clearFieldError, validateOne, validateForm, liveValidation,
    // qr / menu
    renderQR, updateBadge, initNav
  };
}
