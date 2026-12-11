
(function () {
  const KEY = 'eventpass_photos_real_v2';
  const TTL = 7 * 24 * 3600 * 1000;

  /* kind : 'lieu' = photo du lieu · 'illustration' = photo d'ambiance */
  const QUERIES = {
    1:  { q: 'Parc des expositions du Kram', kind: 'lieu' },
    2:  { q: 'Théâtre municipal de Tunis', kind: 'lieu' },
    3:  { q: 'Le Kram Tunis', kind: 'lieu' },
    4:  { q: 'Médina de Sousse', kind: 'lieu' },
    5:  { q: 'Cité de la culture Tunis', kind: 'lieu' },
    6:  { q: 'Tunis exposition décoration', kind: 'illustration' },
    7:  { q: 'Sousse Tunisie', kind: 'lieu' },
    8:  { q: 'tapis tunisien tissage', kind: 'illustration' },
    9:  { q: 'oud musician concert', kind: 'illustration' },
    10: { q: 'web development coding laptop', kind: 'illustration' },
    11: { q: 'hackathon students', kind: 'illustration' },
    12: { q: 'futsal match', kind: 'illustration' },
    13: { q: 'Médina de Sousse ruelle', kind: 'lieu' },
    14: { q: 'electronic music festival', kind: 'illustration' },
    15: { q: 'career fair students', kind: 'illustration' }
  };

  const strip = h => String(h || '').replace(/<[^>]+>/g, '').trim();
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = c => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { /* stockage indisponible */ } };

  async function openverse(q, used) {
    const url = 'https://api.openverse.org/v1/images/?' + new URLSearchParams({
      q: q, page_size: '10', aspect_ratio: 'wide', mature: 'false'
    });
    const r = await fetch(url);
    if (!r.ok) return null;
    const d = await r.json();
    for (const it of (d.results || [])) {
      const u = it.thumbnail || it.url;
      if (!u || used.includes(u)) continue;
      const lic = String(it.license || '').toUpperCase() + (it.license_version ? ' ' + it.license_version : '');
      return { url: u, credit: (strip(it.creator) || 'Auteur inconnu') + ' · ' + (lic.trim() || 'Licence à vérifier') + ' · Openverse' };
    }
    return null;
  }

  async function commons(q, used) {
    const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
      action: 'query', format: 'json', origin: '*',
      generator: 'search', gsrnamespace: '6', gsrlimit: '10',
      gsrsearch: q + ' filetype:bitmap',
      prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '720'
    });
    const r = await fetch(url);
    if (!r.ok) return null;
    const d = await r.json();
    const pages = Object.values((d.query && d.query.pages) || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
    for (const p of pages) {
      const info = p.imageinfo && p.imageinfo[0];
      if (!info || !info.thumburl || used.includes(info.thumburl)) continue;
      const m = info.extmetadata || {};
      return {
        url: info.thumburl,
        credit: (m.Artist ? strip(m.Artist.value) : 'Auteur inconnu') + ' · ' +
                (m.LicenseShortName ? strip(m.LicenseShortName.value) : 'Licence à vérifier') + ' · Wikimedia Commons'
      };
    }
    return null;
  }

  async function search(spec, used) {
    const order = spec.kind === 'lieu' ? [commons, openverse] : [openverse, commons];
    for (const fn of order) {
      try { const res = await fn(spec.q, used); if (res) return res; } catch (e) { /* source indisponible : on essaie l'autre */ }
    }
    return null;
  }

  let queue = Promise.resolve();   /* appels l'un après l'autre : évite doublons et limites de débit */
  const pending = {};

  function getPhoto(id) {
    if (pending[id]) return pending[id];
    pending[id] = (queue = queue.then(async () => {
      const spec = QUERIES[id];
      if (!spec) return null;
      const cache = load();
      const hit = cache[id];
      if (hit && Date.now() - hit.t < TTL) return hit;
      const used = Object.keys(cache).filter(k => String(k) !== String(id)).map(k => cache[k].url);
      const res = await search(spec, used);
      if (!res) return null;
      const label = spec.kind === 'lieu' ? 'Photo du lieu' : 'Photo d’illustration';
      const entry = { url: res.url, credit: label + ' — ' + res.credit, t: Date.now() };
      cache[id] = entry;
      save(cache);
      return entry;
    }));
    return pending[id];
  }

  function applyToDom(id, photo) {
    document.querySelectorAll('img[data-event-id="' + id + '"]').forEach(img => {
      img.src = photo.url;
      const box = img.parentElement;
      let c = box.querySelector('.photo-credit');
      if (!c) { c = document.createElement('span'); c.className = 'photo-credit'; box.appendChild(c); }
      c.textContent = photo.credit;
    });
    document.querySelectorAll('.slide-photo[data-event-id="' + id + '"]').forEach(el => {
      el.style.backgroundImage = "url('" + photo.url + "')";
    });
  }

  async function upgradeById(id) {
    const ev = (typeof EVENTS !== 'undefined') && EVENTS.find(e => e.id === Number(id));
    if (!ev || ev._photoTried) return;
    ev._photoTried = true;
    const photo = await getPhoto(id);
    if (!photo) return;
    ev.image = photo.url;
    ev.imageCredit = photo.credit;
    applyToDom(id, photo);
  }

  /* Carrousel : arrière-plans CSS, sans événement onerror → on teste la photo locale */
  function scanSlides() {
    document.querySelectorAll('.slide-photo[data-event-id]:not([data-photo-checked])').forEach(el => {
      el.dataset.photoChecked = '1';
      const ev = EVENTS.find(e => e.id === Number(el.dataset.eventId));
      if (!ev) return;
      const t = new Image();
      t.onerror = () => upgradeById(el.dataset.eventId);
      t.src = ev.image;
    });
  }

  window.EventPhotos = {
    upgrade: img => upgradeById(img.dataset.eventId),
    clearCache: () => { try { localStorage.removeItem(KEY); } catch (e) { /* rien */ } }
  };

  if (typeof document !== 'undefined') {
    new MutationObserver(scanSlides).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', scanSlides);
  }
})();
