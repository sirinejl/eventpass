'use strict';
/* =====================================================================
   EventPass — Données
   Événements annoncés publiquement pour novembre-décembre 2026.
   Événements réels (id 1 à 8) : dates et lieux issus de sources publiques.
   Événements fictifs (id 9 à 27, champ fictive:true) : dates relatives à ANCHOR.
   Dans tous les cas, tarifs, capacités, places restantes et réservations sont simulés.
   ===================================================================== */

const ANCHOR_KEY = 'eventpass.anchor';

function getAnchor() {
  const midnight = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
  try {
    let v = Number(localStorage.getItem(ANCHOR_KEY));
    // Ancre = jour de la première visite ; renouvelée après 5 jours pour que les
    // événements fictifs (dates relatives) restent toujours à venir.
    if (!v || Date.now() - v > 5 * 86400000) { v = midnight(); localStorage.setItem(ANCHOR_KEY, String(v)); }
    return v;
  } catch (e) {
    return midnight();
  }
}
const ANCHOR = getAnchor();

/** Timestamp (ms) du jour « ANCHOR + days » à l'heure h:m. */
function on(y, mo, d, h = 9, m = 0) { return new Date(y, mo - 1, d, h, m, 0, 0).getTime(); }
function at(days, h, m = 0) {
  const d = new Date(ANCHOR);
  d.setDate(d.getDate() + days);
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

/* ---------- Icônes SVG (trait, héritent de la couleur du texte) ---------- */
const ICONS = {
  calendar: "<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M16 3v4M8 3v4M3 10h18\"/>",
  pin: "<path d=\"M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z\"/><circle cx=\"12\" cy=\"10\" r=\"2.5\"/>",
  users: "<circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.3c2 .8 3.5 2.8 3.5 5.7\"/>",
  card: "<rect x=\"2.5\" y=\"5\" width=\"19\" height=\"14\" rx=\"2.5\"/><path d=\"M2.5 10h19M6.5 15h4\"/>",
  ticket: "<path d=\"M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z\"/><path d=\"M14 6v12\" stroke-dasharray=\"2 2.5\"/>",
  user: "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8\"/>",
  clock: "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>",
  mail: "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"m3.5 7 8.5 6.5L20.5 7\"/>",
  phone: "<path d=\"M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z\"/>",
  search: "<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-4-4\"/>",
  check: "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m8 12.5 3 3 5-6\"/>",
  alert: "<path d=\"M12 3 2.5 20h19z\"/><path d=\"M12 10v5M12 17.5v.5\"/>",
  info: "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v5M12 7.5v.5\"/>",
  print: "<path d=\"M7 9V3h10v6\"/><rect x=\"3\" y=\"9\" width=\"18\" height=\"8\" rx=\"2\"/><path d=\"M7 14h10v7H7z\"/>",
  mic: "<rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3\"/>",
  star: "<path d=\"m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z\"/>",
  trophy: "<path d=\"M8 4h8v6a4 4 0 0 1-8 0z\"/><path d=\"M8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 14v4M8 21h8M10 18h4\"/>",
  zap: "<path d=\"M13 2 4 14h7l-1 8 9-12h-7z\"/>",
  grad: "<path d=\"m2 9 10-5 10 5-10 5z\"/><path d=\"M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5M22 9v6\"/>",
  undo: "<path d=\"M9 14 4 9l5-5\"/><path d=\"M4 9h10a6 6 0 0 1 0 12h-3\"/>",
  pause: "<path d=\"M8 5v14M16 5v14\"/>",
  play: "<path d=\"M7 4.5v15l12-7.5z\"/>",
  chevron: "<path d=\"m6 9 6 6 6-6\"/>",
  arrow: "<path d=\"M5 12h14M13 6l6 6-6 6\"/>",
  music: "<path d=\"M9 18V5l11-2v13\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"17\" cy=\"16\" r=\"3\"/>",
  frame: "<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"m3 16 5-5 4 4 3-3 6 6\"/>"
};
function icon(name) {
  return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
}

const MAX_QTY = 5; // quantité maximale de billets par réservation

const CATEGORIES = [
  { id: 'conference',  label: 'Conférences & business',  single: 'Conférence',  icon: icon('mic'),    desc: 'Rencontres professionnelles, recherche et innovation.' },
  { id: 'festival',    label: 'Culture & spectacles',    single: 'Culture',     icon: icon('star'),   desc: 'Théâtre, cinéma, arts et rendez-vous culturels.' },
  { id: 'exposition',  label: 'Salons & expositions',    single: 'Exposition',  icon: icon('frame'),  desc: 'Salons professionnels, artisanat, design et création.' },
  { id: 'concert',     label: 'Concerts & musique',      single: 'Concert',     icon: icon('music'),  desc: 'Soirées live, musiques traditionnelles et festivals.' },
  { id: 'atelier',     label: 'Ateliers & formations',   single: 'Atelier',     icon: icon('grad'),   desc: 'Ateliers pratiques et initiations en petit groupe.' },
  { id: 'competition', label: 'Compétitions & sport',    single: 'Compétition', icon: icon('trophy'), desc: 'Hackathons, tournois et défis étudiants.' }
];

const TICKET_TYPES = [
  { id: 'standard', label: 'Standard', factor: 1,   desc: 'Accès général' },
  { id: 'etudiant', label: 'Étudiant', factor: 0.7, desc: '−30 % · carte étudiante à présenter' },
  { id: 'vip',      label: 'VIP',      factor: 2,   desc: 'Places réservées + accueil dédié' }
];

/* Codes promotionnels fictifs (réduction en pourcentage). */
const PROMO_CODES = {
  EVENT10:    { percent: 10, label: '−10 %' },
  ETUDIANT15: { percent: 15, label: '−15 %' },
  WELCOME20:  { percent: 20, label: '−20 %' }
};

const COMMON_CONDITIONS = [
  'Les conditions d’accès définitives sont fixées par l’organisateur.',
  'Vérifiez le programme, les horaires et le lieu exact avant votre déplacement.',
  'Les tarifs et disponibilités affichés sur EventPass sont des valeurs de démonstration.',
  'Une réservation créée sur cette maquette ne constitue pas une inscription officielle.'
];

/* ---------------------------------------------------------------------
   Événements : id, title, category, city, venue, start (timestamp),
   durationH, price (TND, 0 = gratuit), capacity, remaining (places
   restantes au départ), featured, summary, description, program, extra.
   --------------------------------------------------------------------- */

/* ---------------------------------------------------------------------
   PHOTOS PAR ÉVÉNEMENT
   Une photo propre à chaque événement : déposez le fichier dans
   assets/events/ avec EXACTEMENT le nom indiqué ci-dessous.
   Si le fichier est absent, l'image générique de la catégorie s'affiche.
   --------------------------------------------------------------------- */
const EVENT_PHOTOS = {
  1: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Visitor_in_exhibition.JPG/960px-Visitor_in_exhibition.JPG",
  2: "https://upload.wikimedia.org/wikipedia/commons/d/db/Stage_actors.jpg",
  3: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Visitor_in_exhibition.JPG/960px-Visitor_in_exhibition.JPG",
  4: "assets/events/symposium-arts-sousse.jpg",
  5: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Audience_during_screening.jpg/1280px-Audience_during_screening.jpg",
  6: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Visitor_in_exhibition.JPG/960px-Visitor_in_exhibition.JPG",
  7: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Public_Speaking_In_Front_of_Large_Crowds.jpg/1280px-Public_Speaking_In_Front_of_Large_Crowds.jpg",
  8: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Visitor_in_exhibition.JPG/960px-Visitor_in_exhibition.JPG",
  9: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Musicians_perform_live_on_stage_during_a_concert_at_a_local_venue.jpg/1280px-Musicians_perform_live_on_stage_during_a_concert_at_a_local_venue.jpg",
  10: "https://live.staticflickr.com/4239/35265817852_2845045818_o.jpg",
  11: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Public_Speaking_In_Front_of_Large_Crowds.jpg/1280px-Public_Speaking_In_Front_of_Large_Crowds.jpg",
  12: "assets/events/futsal-monastir.webp",
  13: "https://live.staticflickr.com/4239/35265817852_2845045818_o.jpg",
  14: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Musicians_perform_live_on_stage_during_a_concert_at_a_local_venue.jpg/1280px-Musicians_perform_live_on_stage_during_a_concert_at_a_local_venue.jpg",
  15: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Public_Speaking_In_Front_of_Large_Crowds.jpg/1280px-Public_Speaking_In_Front_of_Large_Crowds.jpg",
  16: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Public_Speaking_In_Front_of_Large_Crowds.jpg/1280px-Public_Speaking_In_Front_of_Large_Crowds.jpg",
  17: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Visitor_in_exhibition.JPG/960px-Visitor_in_exhibition.JPG",
  18: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Musicians_perform_live_on_stage_during_a_concert_at_a_local_venue.jpg/1280px-Musicians_perform_live_on_stage_during_a_concert_at_a_local_venue.jpg",
  19: "https://live.staticflickr.com/4239/35265817852_2845045818_o.jpg",
  20: "assets/events/futsal-monastir.webp",
  21: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Audience_during_screening.jpg/1280px-Audience_during_screening.jpg",
  22: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Public_Speaking_In_Front_of_Large_Crowds.jpg/1280px-Public_Speaking_In_Front_of_Large_Crowds.jpg",
  23: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Visitor_in_exhibition.JPG/960px-Visitor_in_exhibition.JPG",
  24: "https://live.staticflickr.com/4239/35265817852_2845045818_o.jpg",
  25: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Public_Speaking_In_Front_of_Large_Crowds.jpg/1280px-Public_Speaking_In_Front_of_Large_Crowds.jpg",
  26: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Musicians_perform_live_on_stage_during_a_concert_at_a_local_venue.jpg/1280px-Musicians_perform_live_on_stage_during_a_concert_at_a_local_venue.jpg",
  27: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Public_Speaking_In_Front_of_Large_Crowds.jpg/1280px-Public_Speaking_In_Front_of_Large_Crowds.jpg"
};

const EVENTS = [
  /* ===== Événements réels (sources publiques) ===== */
  {
    id: 1, title: 'SAPRI 2026 — Salon international des équipements et services industriels', category: 'exposition', city: 'Tunis',
    venue: 'Parc des Expositions du Kram, Le Kram', start: on(2026, 11, 17, 9), durationH: 9, end: on(2026, 11, 20, 18, 30),
    price: 18, capacity: 500, remaining: 310, featured: true, image: 'assets/exhibition.webp',
    dateLabel: '17 – 20 novembre 2026', timeLabel: '09:00 – 18:30',
    summary: 'Quatre jours dédiés à la maintenance industrielle, aux équipements et à l’innovation.',
    description: 'La 10e édition du SAPRI rassemble les professionnels de la pièce de rechange, de la maintenance industrielle et des services techniques. Le salon est organisé par le CETIME en partenariat avec la Société des Foires Internationales de Tunis.',
    program: [['17–20 nov.', 'Exposition professionnelle et rencontres B2B'], ['Selon agenda', 'Conférences et animations thématiques']],
    officialUrl: 'https://sapri.tn/', sourceLabel: 'Site officiel SAPRI', sourceNote: 'Dates, horaires et lieu publiés par l’organisateur. Tarif, capacité et stock de billets simulés.'
  },
  {
    id: 2, title: 'Journées Théâtrales de Carthage — 27e édition', category: 'festival', city: 'Tunis',
    venue: 'Tunis — salles participantes selon le programme officiel', start: on(2026, 11, 21, 18), durationH: 4, end: on(2026, 11, 28, 23),
    price: 15, capacity: 400, remaining: 220, featured: true, image: 'assets/theatre.webp',
    dateLabel: '21 – 28 novembre 2026', timeLabel: 'Horaires selon les représentations',
    summary: 'Une semaine consacrée aux scènes tunisienne, arabe et africaine.',
    description: 'La 27e édition des Journées Théâtrales de Carthage se tient du 21 au 28 novembre 2026 sous la direction de l’homme de théâtre Slim Sanhaji. Les spectacles et lieux sont à consulter dans le programme publié par les organisateurs.',
    program: [['21 nov.', 'Ouverture de la 27e édition'], ['21–28 nov.', 'Représentations et rencontres — horaires selon le programme']],
    officialUrl: 'https://www.tap.info.tn/fr/Portail-Culture-et-M%C3%A9dias/20758375-la-27%E1%B5%89-%C3%A9dition-des', sourceLabel: 'TAP — annonce officielle', sourceNote: 'Dates et direction artistique confirmées par l’agence TAP. Tarif et stock simulés.'
  },
  {
    id: 3, title: 'Tunisia Art Fair 2026', category: 'exposition', city: 'Le Kram',
    venue: 'Parc des Expositions du Kram, Le Kram', start: on(2026, 11, 26, 10), durationH: 8, end: on(2026, 11, 29, 19),
    price: 20, capacity: 350, remaining: 190, featured: true, image: 'assets/exhibition.webp',
    dateLabel: '26 – 29 novembre 2026', timeLabel: 'Horaires à confirmer',
    summary: 'Foire internationale d’art contemporain réunissant artistes, galeries et collectionneurs.',
    description: 'Tunisia Art Fair est présentée comme une foire internationale d’art contemporain organisée au Parc des Expositions du Kram. Elle réunit artistes, collectionneurs, galeristes et institutions autour de la création contemporaine.',
    program: [['26–29 nov.', 'Expositions et rencontres — programme détaillé à confirmer']],
    officialUrl: 'https://www.fkram.com.tn/calendar.php?lang=fr', sourceLabel: 'Agenda officiel — Foire du Kram', sourceNote: 'Dates et lieu issus de l’agenda de la Foire du Kram. Tarif, capacité et stock simulés.'
  },
  {
    id: 4, title: 'Symposium international des arts — 3e édition', category: 'festival', city: 'Sousse',
    venue: 'Sousse — site exact à confirmer', start: on(2026, 11, 30, 9), durationH: 8, end: on(2026, 12, 5, 18),
    price: 12, capacity: 250, remaining: 160, featured: false, image: 'assets/theatre.webp',
    dateLabel: '30 novembre – 5 décembre 2026', timeLabel: 'Horaires à confirmer',
    summary: 'Rencontre artistique internationale autour du thème « Travel with Your Art ».',
    description: 'La troisième édition du Symposium international des arts est annoncée à Sousse sous le thème « Travel with Your Art ». Les informations détaillées sur le lieu, les horaires et le programme restent à confirmer auprès des organisateurs.',
    program: [['30 nov. – 5 déc.', 'Symposium, échanges et activités artistiques — détails à confirmer']],
    officialUrl: 'https://www.tap.info.tn/fr/Portal-Society/20358835-sousse-to-host-3rd', sourceLabel: 'TAP — annonce', sourceNote: 'Dates, ville et thème annoncés par TAP. Site exact, tarif et stock simulés / à confirmer. Visuel : affiche officielle de la 3e édition du Tunisia Art Symposium International.'
  },
  {
    id: 5, title: 'Journées Cinématographiques de Carthage — 37e édition', category: 'festival', city: 'Tunis',
    venue: 'Tunis — salles participantes selon le programme officiel', start: on(2026, 12, 12, 18), durationH: 4, end: on(2026, 12, 19, 23),
    price: 12, capacity: 600, remaining: 380, featured: true, image: 'assets/cinema.webp',
    dateLabel: '12 – 19 décembre 2026', timeLabel: 'Horaires selon les projections',
    summary: 'Le rendez-vous du cinéma d’auteur africain et arabe revient à Tunis.',
    description: 'La 37e édition des Journées Cinématographiques de Carthage est programmée du 12 au 19 décembre 2026 à Tunis. Les films, salles et horaires seront précisés dans le programme officiel.',
    program: [['12 déc.', 'Ouverture du festival'], ['12–19 déc.', 'Projections et rencontres — horaires selon le programme']],
    officialUrl: 'https://news.gnet.tn/agenda-culturel-2026-jmc-jtc-et-jcc-trois-rendez-vous-majeurs-pour-le-rayonnement-de-la-tunisie/', sourceLabel: 'Agenda culturel 2026', sourceNote: 'Dates annoncées dans le calendrier culturel 2026. Tarif et stock simulés.'
  },
  {
    id: 6, title: 'DAR DECO — Salon de la décoration et du design', category: 'exposition', city: 'Le Kram',
    venue: 'Parc des Expositions du Kram, Le Kram', start: on(2026, 12, 18, 10, 30), durationH: 8, end: on(2026, 12, 27, 19),
    price: 10, capacity: 700, remaining: 420, featured: false, image: 'assets/exhibition.webp',
    dateLabel: '18 – 27 décembre 2026', timeLabel: '10:30 – 19:00',
    summary: 'Un rendez-vous autour de l’aménagement, de la décoration et du design.',
    description: 'DAR DECO est un salon consacré à la décoration et au design au Parc des Expositions du Kram. L’événement propose plusieurs espaces thématiques dédiés à l’univers de la maison et du jardin.',
    program: [['18–27 déc.', 'Salon ouvert au public — 10:30 à 19:00']],
    officialUrl: 'https://www.fkram.com.tn/calendar.php?lang=fr', sourceLabel: 'Agenda officiel — Foire du Kram', sourceNote: 'Dates, horaires et lieu issus de l’agenda de la Foire du Kram. Tarif et stock simulés.'
  },
  {
    id: 7, title: '13th Tunisian Society for Financial Studies Conference', category: 'conference', city: 'Sousse',
    venue: 'Sousse, Tunisie — lieu exact à confirmer', start: on(2026, 12, 18, 9), durationH: 8, end: on(2026, 12, 19, 18),
    price: 25, capacity: 300, remaining: 180, featured: false, image: 'assets/conference.webp',
    dateLabel: '18 – 19 décembre 2026', timeLabel: 'Programme horaire à confirmer',
    summary: 'Conférence scientifique internationale consacrée aux études financières.',
    description: 'La 13e conférence annuelle de la Tunisian Society for Financial Studies est annoncée à Sousse les 18 et 19 décembre 2026. Le site de l’organisateur indique deux keynote speakers et une capacité de 300 personnes. Les informations d’inscription et le lieu exact sont à vérifier sur le site officiel.',
    program: [['18–19 déc.', 'Sessions scientifiques et conférences — horaires à confirmer']],
    officialUrl: 'https://tsfs.tn/presentation', sourceLabel: 'Tunisian Society for Financial Studies', sourceNote: 'Dates, ville et capacité annoncées par l’organisateur. Tarif et stock de billets simulés.'
  },
  {
    id: 8, title: 'Foire du Tapis et des Tissages Traditionnels', category: 'exposition', city: 'Le Kram',
    venue: 'Parc des Expositions du Kram, Le Kram', start: on(2026, 12, 18, 10, 30), durationH: 8, end: on(2026, 12, 27, 19),
    price: 8, capacity: 500, remaining: 330, featured: false, image: 'assets/exhibition.webp',
    dateLabel: '18 – 27 décembre 2026', timeLabel: 'Horaires à confirmer',
    summary: 'Artisanat textile et savoir-faire traditionnels tunisiens.',
    description: 'La Foire du Tapis et des Tissages Traditionnels figure au programme des manifestations 2026 du Parc des Expositions du Kram, avec l’Office National de l’Artisanat et la Foire du Kram comme organisateurs.',
    program: [['18–27 déc.', 'Exposition et vente — détails à confirmer']],
    officialUrl: 'https://www.fkram.com.tn/pdf/agenda.pdf', sourceLabel: 'Programme des manifestations 2026', sourceNote: 'Dates et organisateurs issus de l’agenda officiel. Tarif et stock simulés.'
  },

  /* ===== Événements fictifs de démonstration (dates relatives à ANCHOR) ===== */
  {
    id: 9, title: 'Nuit du Malouf — concert de démonstration', category: 'concert', city: 'Sousse',
    venue: 'Palais de la Culture (lieu fictif)', start: at(7, 20), durationH: 3,
    price: 25, capacity: 300, remaining: 140, featured: true, fictive: true, image: 'assets/theatre.webp',
    timeLabel: '20:00 – 23:00',
    summary: 'Une soirée de musique traditionnelle tunisienne avec orchestre et chanteurs invités.',
    description: 'Concert fictif créé pour la démonstration de la plateforme : une soirée consacrée au malouf, avec un orchestre et trois chanteurs invités.',
    program: [['19:15', 'Ouverture des portes'], ['20:00', 'Première partie : orchestre'], ['21:15', 'Entracte'], ['21:30', 'Seconde partie : chanteurs invités']],
    sourceNote: 'Événement fictif créé pour la démonstration. Aucune source officielle : tout est simulé.'
  },
  {
    id: 10, title: 'Atelier : premiers pas en développement web', category: 'atelier', city: 'Sousse',
    venue: 'Salle B12, campus universitaire (lieu fictif)', start: at(10, 14), durationH: 3,
    price: 0, capacity: 40, remaining: 12, featured: false, fictive: true, image: 'assets/conference.webp',
    timeLabel: '14:00 – 17:00',
    summary: 'Initiation gratuite à HTML, CSS et JavaScript. Apportez votre ordinateur portable.',
    description: 'Atelier fictif et gratuit : en trois heures, les participants construisent une page web simple, de la structure HTML jusqu’à une interaction en JavaScript.',
    program: [['14:00', 'Accueil et installation'], ['14:20', 'HTML et CSS : une première page'], ['15:30', 'Pause'], ['15:45', 'JavaScript : rendre la page interactive']],
    extra: ['Ordinateur portable personnel indispensable.'],
    sourceNote: 'Événement fictif créé pour la démonstration. Événement gratuit pour tester ce cas dans la réservation.'
  },
  {
    id: 11, title: 'Hackathon étudiant 24 h — EventPass Challenge', category: 'competition', city: 'Sousse',
    venue: 'Espace innovation (lieu fictif)', start: at(14, 9), durationH: 24,
    price: 10, capacity: 120, remaining: 45, featured: true, fictive: true, image: 'assets/conference.webp',
    timeLabel: '09:00 — durée 24 h',
    summary: 'Par équipes de quatre, concevez un prototype en 24 heures devant un jury.',
    description: 'Compétition fictive pour étudiants : des équipes de quatre développent un prototype autour du thème « événements et mobilité », puis le présentent devant un jury.',
    program: [['09:00', 'Lancement et annonce du thème'], ['09:30', 'Début du développement'], ['Jour 2, 08:00', 'Fin du développement'], ['Jour 2, 10:00', 'Présentations devant le jury']],
    extra: ['Inscription par équipe de 4 personnes (démonstration).'],
    sourceNote: 'Événement fictif créé pour la démonstration. Aucune source officielle : tout est simulé.'
  },
  {
    id: 12, title: 'Tournoi inter-universités de futsal', category: 'competition', city: 'Monastir',
    venue: 'Complexe sportif (lieu fictif)', start: at(18, 10), durationH: 6,
    price: 5, capacity: 200, remaining: 0, featured: false, fictive: true, image: 'assets/events/futsal-monastir.webp',
    timeLabel: '10:00 – 16:00',
    summary: 'Huit équipes universitaires s’affrontent pour le trophée de la région.',
    description: 'Tournoi fictif de futsal : huit équipes, matchs de poule le matin et phase finale l’après-midi. Cet événement est volontairement complet pour tester le bouton « Complet ».',
    program: [['10:00', 'Matchs de poule'], ['13:30', 'Pause déjeuner'], ['14:30', 'Demi-finales'], ['15:30', 'Finale et remise du trophée']],
    sourceNote: 'Événement fictif créé pour la démonstration. Complet volontairement pour tester ce cas.'
  },
  {
    id: 13, title: 'Atelier de photographie urbaine — Médina de Sousse', category: 'atelier', city: 'Sousse',
    venue: 'Point de rendez-vous devant la Médina (lieu fictif)', start: at(21, 15), durationH: 3,
    price: 30, capacity: 20, remaining: 4, featured: false, fictive: true, image: 'assets/exhibition.webp',
    timeLabel: '15:00 – 18:00',
    summary: 'Une balade photo guidée dans la Médina, en petit groupe de vingt personnes.',
    description: 'Atelier fictif : un photographe guide un groupe de vingt personnes dans la Médina pour travailler la lumière, le cadrage et la composition. Il ne reste que quelques places pour tester l’étiquette « Dernières places ».',
    program: [['15:00', 'Briefing et conseils'], ['15:20', 'Balade photo guidée'], ['17:15', 'Sélection et retours sur les images']],
    extra: ['Appareil photo ou smartphone personnel.'],
    sourceNote: 'Événement fictif créé pour la démonstration. Places limitées volontairement pour tester ce cas.'
  },
  {
    id: 14, title: 'Festival de musique électronique — édition démo', category: 'concert', city: 'Tunis',
    venue: 'Parc urbain (lieu fictif)', start: at(35, 19), durationH: 5,
    price: 45, capacity: 800, remaining: 520, featured: true, fictive: true, image: 'assets/theatre.webp',
    timeLabel: '19:00 – 00:00',
    summary: 'Une soirée en plein air avec trois scènes et des DJ de la région.',
    description: 'Festival fictif de musique électronique : trois scènes, une dizaine de DJ et des animations visuelles. Il sert à illustrer les billets VIP de la plateforme.',
    program: [['19:00', 'Ouverture des portes'], ['19:30', 'Scène 1 : sets d’ouverture'], ['21:30', 'Scène principale : têtes d’affiche'], ['23:30', 'Final collectif']],
    sourceNote: 'Événement fictif créé pour la démonstration. Aucune source officielle : tout est simulé.'
  },
  {
    id: 15, title: 'Forum Carrières & Orientation', category: 'conference', city: 'Tunis',
    venue: 'Centre de conférences (lieu fictif)', start: at(26, 9), durationH: 7,
    price: 8, capacity: 400, remaining: 250, featured: false, fictive: true, image: 'assets/conference.webp',
    timeLabel: '09:00 – 16:00',
    summary: 'Rencontrez des entreprises et des écoles lors d’une journée d’échanges.',
    description: 'Forum fictif dédié aux étudiants : stands d’entreprises, conférences sur les métiers du numérique et ateliers de préparation aux entretiens.',
    program: [['09:00', 'Ouverture et stands'], ['11:00', 'Conférence : métiers du numérique'], ['14:00', 'Ateliers CV et entretiens'], ['15:30', 'Table ronde de clôture']],
    sourceNote: 'Événement fictif créé pour la démonstration. Aucune source officielle : tout est simulé.'
  },
  {
    id: 16, title: "Forum des métiers du numérique", category: 'conference', city: 'Sousse',
    venue: "Centre culturel universitaire (lieu fictif)", start: at(40, 9), durationH: 7,
    price: 12, capacity: 220, remaining: 145, featured: true, fictive: true, image: 'assets/conference.webp',
    summary: "Une journée de rencontres autour des carrières, des compétences et des métiers du digital.",
    description: "Événement fictif EventPass réunissant étudiants, jeunes diplômés et professionnels du numérique autour de conférences, de témoignages et de conseils pratiques.",
    program: [["09:00", "Accueil des participants"], ["10:00", "Conférence : les métiers du numérique"], ["13:30", "Rencontres avec les intervenants"], ["15:30", "Atelier CV et entretien"]],
    sourceNote: 'Événement entièrement fictif créé pour la démonstration EventPass. Dates, lieu, tarif et disponibilités simulés.'
  },
  {
    id: 17, title: "Marché des créateurs — édition hiver", category: 'exposition', city: 'Monastir',
    venue: "Maison de la culture (lieu fictif)", start: at(43, 10), durationH: 6,
    price: 6, capacity: 180, remaining: 96, featured: false, fictive: true, image: 'assets/exhibition.webp',
    summary: "Un marché fictif dédié à l’artisanat, au design et aux créations locales.",
    description: "Une journée imaginée pour mettre en valeur les créateurs locaux, les objets faits main, les accessoires et les petites marques indépendantes.",
    program: [["10:00", "Ouverture des stands"], ["11:30", "Rencontre avec les créateurs"], ["14:00", "Démonstrations artisanales"], ["16:00", "Clôture du marché"]],
    sourceNote: 'Événement entièrement fictif créé pour la démonstration EventPass. Dates, lieu, tarif et disponibilités simulés.'
  },
  {
    id: 18, title: "Soirée jazz au bord de mer", category: 'concert', city: 'Mahdia',
    venue: "Espace culturel du port (lieu fictif)", start: at(47, 19), durationH: 3,
    price: 22, capacity: 260, remaining: 170, featured: true, fictive: true, image: 'assets/theatre.webp',
    summary: "Une soirée musicale fictive autour du jazz et des musiques improvisées.",
    description: "EventPass propose une soirée de démonstration consacrée au jazz, avec un quartet, des invités et un moment d’échange avec les musiciens.",
    program: [["19:00", "Ouverture des portes"], ["19:45", "Première partie acoustique"], ["21:00", "Concert principal"], ["22:15", "Rencontre avec les artistes"]],
    sourceNote: 'Événement entièrement fictif créé pour la démonstration EventPass. Dates, lieu, tarif et disponibilités simulés.'
  },
  {
    id: 19, title: "Atelier robotique et objets connectés", category: 'atelier', city: 'Sfax',
    venue: "FabLab universitaire (lieu fictif)", start: at(50, 13), durationH: 4,
    price: 15, capacity: 36, remaining: 18, featured: false, fictive: true, image: 'assets/conference.webp',
    summary: "Une initiation pratique à la robotique, aux capteurs et aux objets connectés.",
    description: "Atelier fictif destiné aux étudiants curieux de découvrir les bases de la robotique et de l’Internet des objets à travers une petite réalisation guidée.",
    program: [["13:00", "Accueil et présentation du matériel"], ["13:30", "Découverte des capteurs"], ["15:00", "Montage du prototype"], ["16:30", "Démonstration des projets"]],
    sourceNote: 'Événement entièrement fictif créé pour la démonstration EventPass. Dates, lieu, tarif et disponibilités simulés.'
  },
  {
    id: 20, title: "Tournoi universitaire de basketball 3×3", category: 'competition', city: 'Sousse',
    venue: "Terrain multisports (lieu fictif)", start: at(54, 10), durationH: 6,
    price: 7, capacity: 160, remaining: 88, featured: false, fictive: true, image: 'assets/exhibition.webp',
    summary: "Une compétition fictive entre équipes étudiantes dans un format 3×3.",
    description: "Une journée sportive de démonstration réunissant des équipes universitaires pour des matchs courts, une phase finale et une remise de trophées.",
    program: [["10:00", "Accueil des équipes"], ["10:30", "Phase de groupes"], ["13:30", "Demi-finales"], ["15:00", "Finale et remise des prix"]],
    sourceNote: 'Événement entièrement fictif créé pour la démonstration EventPass. Dates, lieu, tarif et disponibilités simulés.'
  },
  {
    id: 21, title: "Festival du court-métrage étudiant", category: 'festival', city: 'Tunis',
    venue: "Cinéma municipal (lieu fictif)", start: at(58, 17), durationH: 5,
    price: 10, capacity: 300, remaining: 210, featured: true, fictive: true, image: 'assets/cinema.webp',
    summary: "Une sélection fictive de courts-métrages réalisés par de jeunes talents.",
    description: "Cette soirée de démonstration met à l’honneur la création audiovisuelle étudiante avec des projections, des échanges et un vote symbolique du public.",
    program: [["17:00", "Accueil du public"], ["17:30", "Première série de projections"], ["19:00", "Échange avec les réalisateurs"], ["20:00", "Prix du public"]],
    sourceNote: 'Événement entièrement fictif créé pour la démonstration EventPass. Dates, lieu, tarif et disponibilités simulés.'
  },
  {
    id: 22, title: "Conférence : intelligence artificielle et société", category: 'conference', city: 'Monastir',
    venue: "Auditorium des sciences (lieu fictif)", start: at(62, 9), durationH: 5,
    price: 18, capacity: 240, remaining: 120, featured: false, fictive: true, image: 'assets/conference.webp',
    summary: "Une rencontre fictive pour débattre des usages et des enjeux de l’intelligence artificielle.",
    description: "Une conférence de démonstration qui aborde les applications de l’intelligence artificielle, les questions éthiques et les transformations des métiers.",
    program: [["09:00", "Accueil et introduction"], ["09:30", "Applications de l’IA"], ["11:00", "Éthique et responsabilité"], ["13:00", "Questions et débat"]],
    sourceNote: 'Événement entièrement fictif créé pour la démonstration EventPass. Dates, lieu, tarif et disponibilités simulés.'
  },
  {
    id: 23, title: "Exposition photo : regards sur la Tunisie", category: 'exposition', city: 'Mahdia',
    venue: "Galerie municipale (lieu fictif)", start: at(66, 10), durationH: 7,
    price: 5, capacity: 150, remaining: 105, featured: false, fictive: true, image: 'assets/exhibition.webp',
    summary: "Une exposition fictive de photographies consacrées aux villes et aux paysages tunisiens.",
    description: "Une exposition de démonstration présentant des regards photographiques sur le patrimoine, les scènes de vie et les paysages de différentes régions tunisiennes.",
    program: [["10:00", "Ouverture de l’exposition"], ["11:30", "Visite commentée"], ["14:00", "Rencontre avec les photographes"], ["16:00", "Échanges avec le public"]],
    sourceNote: 'Événement entièrement fictif créé pour la démonstration EventPass. Dates, lieu, tarif et disponibilités simulés.'
  },
  {
    id: 24, title: "Atelier prise de parole en public", category: 'atelier', city: 'Tunis',
    venue: "Espace de formation (lieu fictif)", start: at(70, 14), durationH: 3,
    price: 9, capacity: 32, remaining: 9, featured: false, fictive: true, image: 'assets/conference.webp',
    summary: "Des exercices pratiques pour structurer un message et parler avec confiance.",
    description: "Atelier fictif pour étudiants et jeunes professionnels : préparation d’un discours, gestion du stress, articulation et exercices de présentation devant un groupe.",
    program: [["14:00", "Présentation des techniques"], ["14:30", "Construire un message clair"], ["15:15", "Exercices en petits groupes"], ["16:15", "Prises de parole et retours"]],
    sourceNote: 'Événement entièrement fictif créé pour la démonstration EventPass. Dates, lieu, tarif et disponibilités simulés.'
  },
  {
    id: 25, title: "Rencontre gaming & e-sport universitaire", category: 'competition', city: 'Sfax',
    venue: "Espace numérique (lieu fictif)", start: at(74, 11), durationH: 7,
    price: 8, capacity: 200, remaining: 130, featured: true, fictive: true, image: 'assets/exhibition.webp',
    summary: "Une journée fictive de jeux, de défis e-sport et de rencontres entre clubs étudiants.",
    description: "Une rencontre de démonstration autour du jeu vidéo et de l’e-sport universitaire, avec des compétitions amicales, des animations et des échanges entre clubs.",
    program: [["11:00", "Ouverture et inscriptions"], ["12:00", "Début des tournois"], ["15:00", "Demi-finales"], ["17:00", "Finales et remise des prix"]],
    sourceNote: 'Événement entièrement fictif créé pour la démonstration EventPass. Dates, lieu, tarif et disponibilités simulés.'
  },
  {
    id: 26, title: "Concert acoustique — voix nouvelles", category: 'concert', city: 'Monastir',
    venue: "Scène culturelle (lieu fictif)", start: at(78, 20), durationH: 2,
    price: 16, capacity: 190, remaining: 74, featured: false, fictive: true, image: 'assets/theatre.webp',
    summary: "Une scène ouverte fictive consacrée aux jeunes artistes et aux formats acoustiques.",
    description: "Une soirée musicale de démonstration réunissant de jeunes chanteurs et instrumentistes autour d’un programme acoustique intimiste.",
    program: [["19:30", "Accueil du public"], ["20:00", "Première partie"], ["21:00", "Scène ouverte"], ["21:45", "Clôture musicale"]],
    sourceNote: 'Événement entièrement fictif créé pour la démonstration EventPass. Dates, lieu, tarif et disponibilités simulés.'
  },
  {
    id: 27, title: "Journée de l’innovation et des projets étudiants", category: 'conference', city: 'Sousse',
    venue: "Campus universitaire (lieu fictif)", start: at(82, 9), durationH: 8,
    price: 0, capacity: 350, remaining: 230, featured: true, fictive: true, image: 'assets/conference.webp',
    summary: "Une journée gratuite pour découvrir des prototypes et des initiatives étudiantes.",
    description: "Événement fictif EventPass valorisant les projets étudiants dans les domaines de la technologie, de l’environnement, de l’éducation et de la culture.",
    program: [["09:00", "Ouverture des stands"], ["10:00", "Présentations des projets"], ["13:00", "Ateliers participatifs"], ["15:30", "Remise des distinctions symboliques"]],
    sourceNote: 'Événement entièrement fictif créé pour la démonstration EventPass. Dates, lieu, tarif et disponibilités simulés.'
  }
];

/* Chaque événement garde sa photo ; l'ancienne image devient l'image de secours */
const IMAGE_POS = { 4: '50% 35%' };
EVENTS.forEach(ev => {
  ev.imagePos = IMAGE_POS[ev.id] || 'center';
  // Utiliser les photos documentaires sélectionnées comme image principale
  // ET comme secours : les anciennes illustrations générées ne sont plus affichées.
  if (EVENT_PHOTOS[ev.id]) ev.image = EVENT_PHOTOS[ev.id];
  ev.fallbackImage = ev.image || EVENT_PHOTOS[1];
  ev.imageCredit = {
    1: "Photo : Nomu420 · CC BY-SA 3.0",
    2: "Photo : Elcaminoplaza · CC BY-SA 3.0",
    3: "Photo : Nomu420 · CC BY-SA 3.0",
    4: "Photo locale · EventPass",
    5: "Photo : Msonal · CC BY-SA 4.0",
    6: "Photo : Nomu420 · CC BY-SA 3.0",
    7: "Photo : delegateconnectimages · CC BY",
    8: "Photo : Nomu420 · CC BY-SA 3.0",
    9: "Photo : Shixart1985 · CC BY 2.0",
    10: "Photo : CDC Global / Heidi Floyd · CC BY 2.0",
    11: "Photo : delegateconnectimages · CC BY",
    12: "Photo fournie · EventPass",
    13: "Photo : CDC Global / Heidi Floyd · CC BY 2.0",
    14: "Photo : Shixart1985 · CC BY 2.0",
    15: "Photo : delegateconnectimages · CC BY",
    16: "Photo : delegateconnectimages · CC BY",
    17: "Photo : Nomu420 · CC BY-SA 3.0",
    18: "Photo : Shixart1985 · CC BY 2.0",
    19: "Photo : CDC Global / Heidi Floyd · CC BY 2.0",
    20: "Photo fournie · EventPass",
    21: "Photo : Msonal · CC BY-SA 4.0",
    22: "Photo : delegateconnectimages · CC BY",
    23: "Photo : Nomu420 · CC BY-SA 3.0",
    24: "Photo : CDC Global / Heidi Floyd · CC BY 2.0",
    25: "Photo : delegateconnectimages · CC BY",
    26: "Photo : Shixart1985 · CC BY 2.0",
    27: "Photo : delegateconnectimages · CC BY"
  }[ev.id] || '';
});
