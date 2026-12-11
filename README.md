# EventPass

**Plateforme de découverte d’événements et de billetterie en ligne**


**Réalisé par :** Sirine Jlassi

---

## Présentation

EventPass est une maquette front-end responsive qui permet de :

- découvrir un catalogue d’événements tunisiens ;
- consulter leurs informations détaillées ;
- effectuer une réservation de démonstration ;
- obtenir un billet numérique avec QR code, consultable et imprimable.

Le projet est développé en **HTML, CSS et JavaScript** natifs, sans framework ni serveur. Les données de l’utilisateur (réservations, places restantes, messages) sont conservées dans le **LocalStorage** du navigateur.

## Aperçu des fonctionnalités

| Page | Fonctionnalités |
|---|---|
| **Accueil** (`index.html`) | Carrousel d’événements à la une, compte à rebours, catégories, événements à venir, galerie, avantages et modalités d’accès |
| **Événements** (`evenements.html`) | Catalogue de 27 événements, recherche, filtres combinés (catégorie, ville, période, prix), tri, fiches détaillées |
| **Réservation** (`reservation.html`) | Choix de l’événement et du tarif, quantité de 1 à 5 billets, code promotionnel, calcul du total en TND, validation du formulaire |
| **Mes billets** (`mes-billets.html`) | Liste des réservations, recherche par référence, billet numérique avec QR code, impression, annulation |
| **Contact** (`contact.html`) | Programme filtré par mois, FAQ, formulaire de contact avec validation |

Autres caractéristiques : interface responsive, navigation au clavier, modales accessibles, notifications et gestion des places restantes en temps réel.

## Tarifs et codes de démonstration

- **Types de billets :** Standard, Étudiant (−30 %), VIP.
- **Codes promotionnels :** `EVENT10` (−10 %), `ETUDIANT15` (−15 %), `WELCOME20` (−20 %).

## Fiabilité des informations

Le catalogue contient **27 événements** :

- **8 événements réels**, annoncés pour novembre et décembre 2026. Leurs dates, lieux et descriptions sont associés à une source consultable dans chaque fiche. Les informations susceptibles d’évoluer (programme détaillé, salle exacte, horaires) sont indiquées comme « à confirmer ».
- **19 événements fictifs** (concerts, ateliers, compétitions, forum…), signalés « Événement fictif » sur leur carte. Leurs dates sont relatives au premier jour d’utilisation du site (renouvelé après 5 jours), afin qu’ils restent toujours à venir pendant la démonstration. Certains cas sont volontairement testables : un événement gratuit, un événement complet et un événement avec « dernières places ».

> **Important :** EventPass n’est pas une billetterie officielle. Les prix, capacités, places restantes, codes promotionnels, références de réservation et billets sont des données de démonstration. Aucun paiement, envoi d’email ou contrôle d’accès réel n’est effectué.

## Photographies

Chaque événement affiche, dans cet ordre :

1. une photo locale placée dans `assets/events/` ;
2. à défaut, une photo libre de droits récupérée via les API **Openverse** ou **Wikimedia Commons**, avec le crédit de l’auteur affiché sous l’image (« Photo du lieu » ou « Photo d’illustration »), mise en cache 7 jours dans le LocalStorage ;
3. à défaut, une image générique.

Les images chargées depuis Internet nécessitent une connexion. Elles illustrent les catégories et ne prétendent pas représenter l’édition 2026 des événements. Les crédits des visuels locaux figurent dans `assets/PHOTO_CREDITS.md`.

## Lancer le projet

1. Décompresser l’archive.
2. Ouvrir `index.html` dans un navigateur récent.
3. Pour une meilleure expérience, lancer un serveur local :
   - extension **Live Server** de VS Code, ou
   - `python -m http.server` à la racine du projet.

Aucune dépendance ni installation n’est nécessaire.

## Structure du projet

```text
eventpass/
├── index.html
├── evenements.html
├── reservation.html
├── mes-billets.html
├── contact.html
├── assets/              # logo, visuels et photos locales
│   ├── events/
│   └── PHOTO_CREDITS.md
├── css/
│   └── style.css
├── js/
│   ├── data.js          # événements, catégories, tarifs, codes promo
│   ├── common.js        # fonctions communes, LocalStorage, composants
│   ├── home.js          # accueil, carrousel, compte à rebours
│   ├── catalog.js       # recherche, filtres, tri, fiches détaillées
│   ├── booking.js       # réservation et calcul du total
│   ├── tickets.js       # billets numériques et QR code
│   ├── contact.js       # programme, FAQ, formulaire
│   ├── photos.js        # photos libres de droits via API
│   └── qrcode.js        # bibliothèque qrcode-generator (MIT)
└── README.md
```

## Données stockées dans le LocalStorage

| Clé | Contenu |
|---|---|
| `eventpass.bookings` | réservations (référence, événement, billet, quantité, total, coordonnées) |
| `eventpass.seats` | places restantes par événement |
| `eventpass.messages` | messages du formulaire de contact |
| `eventpass.anchor` | date de première visite, base des dates des événements fictifs |
| `eventpass_photos_real_v2` | cache des photos et de leurs crédits |

## Technologies

- **HTML5** sémantique (`header`, `nav`, `main`, `section`, `article`, `figure`, `footer`)
- **CSS3** : Grid, Flexbox, variables CSS, animations `@keyframes`, media queries
- **JavaScript (ES6+)** : modules fonctionnels, `fetch` avec `async/await`, LocalStorage
- **qrcode-generator** pour la génération des QR codes

## Sources consultées

- SAPRI 2026 : https://sapri.tn/
- Agenda de la Foire du Kram : https://www.fkram.com.tn/calendar.php?lang=fr
- Journées Théâtrales de Carthage : https://www.tap.info.tn/fr/Portail-Culture-et-M%C3%A9dias/20758375-la-27%E1%B5%89-%C3%A9dition-des
- Symposium international des arts à Sousse : https://www.tap.info.tn/fr/Portal-Society/20358835-sousse-to-host-3rd
- Agenda culturel 2026 (JCC) : https://news.gnet.tn/agenda-culturel-2026-jmc-jtc-et-jcc-trois-rendez-vous-majeurs-pour-le-rayonnement-de-la-tunisie/
- Tunisian Society for Financial Studies : https://tsfs.tn/presentation

Les organisateurs peuvent modifier leurs programmes. Il est conseillé de consulter les liens officiels avant de se déplacer ou de s’inscrire.

## Crédits

- **QR code :** [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) de Kazuhiko Arase, licence MIT.
- **Photographies :** Wikimedia Commons, Flickr et Openverse, sous licences Creative Commons ; auteurs mentionnés sous chaque image.
- **Icônes :** SVG intégrés au projet.

## Auteure

**Sirine Jlassi**