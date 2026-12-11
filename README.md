# EventPass — Plateforme de découverte d’événements et de billetterie

Projet web — Sujet 02, Polytechnique Sousse, année universitaire 2026–2027.

**Réalisé par :** [Nom Prénom] — **Encadrante :** Dr Rim Zarrouk

EventPass est une maquette front-end responsive permettant de découvrir des événements, consulter leurs informations, effectuer une réservation de démonstration et générer un billet numérique avec QR code.

## Fiabilité des informations

Le catalogue contient 27 événements :

- **8 événements réels** annoncés pour novembre et décembre 2026. Leurs dates, lieux et descriptions sont associés à une source consultable dans chaque fiche. Les informations susceptibles d’évoluer (programme détaillé, salle exacte, horaires) sont indiquées comme « à confirmer ».
- **7 événements fictifs** (concerts, ateliers, compétitions, forum), signalés « Événement fictif » sur leur carte. Leurs dates sont relatives au premier jour d’utilisation du site (renouvelé après 5 jours), afin qu’ils restent toujours à venir pendant la démonstration. Certains cas sont volontairement testables : un événement gratuit, un événement complet et un événement avec « dernières places ».

**Important :** EventPass n’est pas une billetterie officielle. Les prix, capacités, places restantes, codes promotionnels, références de réservation et billets sont des données de démonstration. Aucun paiement bancaire, envoi d’email ou contrôle d’accès réel n’est effectué. Les photos affichent, dans cet ordre : une photo locale placée dans `assets/events/` (affiche ou photo fournie par l’organisateur), sinon une photo libre de droits (Openverse ou Wikimedia Commons, crédit affiché sous l’image, « Photo du lieu » ou « Photo d’illustration »), sinon une image générique. Elles ne prétendent pas représenter l’édition 2026 des événements, sauf mention contraire.

## Lancer le projet

1. Décompresser l’archive.
2. Ouvrir `index.html` dans un navigateur récent.
3. Pour une meilleure expérience, lancer un serveur local (Live Server dans VS Code ou `python -m http.server`).

Aucune dépendance ni installation n’est nécessaire. Les images et la bibliothèque QR sont locales.

## Structure

```text
eventpass/
├── index.html
├── evenements.html
├── reservation.html
├── mes-billets.html
├── contact.html
├── assets/             # logo et visuels WebP locaux
├── css/style.css
├── js/
│   ├── data.js         # événements, sources, catégories, tarifs de démo
│   ├── common.js       # fonctions communes, LocalStorage, composants
│   ├── home.js         # accueil et carrousel
│   ├── catalog.js      # recherche, filtres et fiches détaillées
│   ├── booking.js      # réservation simulée et calcul du total
│   ├── tickets.js      # billets numériques et QR code
│   ├── contact.js      # FAQ et formulaire local
│   └── qrcode.js       # qrcode-generator (licence MIT)
└── README.md
```

## Fonctionnalités

- Accueil avec carrousel, compte à rebours et cartes d’événements (en cours ou à venir).
- Catalogue de 27 événements répartis en 6 catégories, avec recherche, filtres combinés et tri.
- Fiches détaillées avec dates, lieu, programme indicatif et lien vers la source.
- Réservation de démonstration, choix du tarif et calcul du montant en TND.
- Billets numériques imprimables avec QR code contenant la référence de démonstration.
- Annulation locale, gestion des places de démonstration et formulaire de contact local.
- Interface responsive, navigation clavier et modales accessibles.

## Données et sources consultées

- SAPRI 2026 : https://sapri.tn/
- Agenda de la Foire du Kram : https://www.fkram.com.tn/calendar.php?lang=fr
- Journées Théâtrales de Carthage : https://www.tap.info.tn/fr/Portail-Culture-et-M%C3%A9dias/20758375-la-27%E1%B5%89-%C3%A9dition-des
- Symposium international des arts à Sousse : https://www.tap.info.tn/fr/Portal-Society/20358835-sousse-to-host-3rd
- Agenda culturel 2026 (JCC) : https://news.gnet.tn/agenda-culturel-2026-jmc-jtc-et-jcc-trois-rendez-vous-majeurs-pour-le-rayonnement-de-la-tunisie/
- Tunisian Society for Financial Studies : https://tsfs.tn/presentation

Les organisateurs peuvent modifier leurs programmes. Toujours consulter les liens officiels avant de se déplacer ou de s’inscrire.

## Crédits

- QR code : qrcode-generator de Kazuhiko Arase, licence MIT.
- Visuels : illustrations photographiques générées pour cette maquette, non documentaires.
- Icônes : SVG intégrés au projet.

## Mise à jour du projet
- Le catalogue comprend désormais 27 événements, dont 19 événements fictifs clairement identifiés.
- La photo fournie pour le tournoi inter-universités de futsal est stockée localement dans `assets/events/futsal-monastir.webp`.
- La sphère décorative de la bannière a été supprimée.
- Les vignettes de date affichent le jour de la semaine, le numéro du jour et le mois dans un style calendrier.


## Photographies réalistes
Les visuels de démonstration ont été remplacés par des photographies documentaires (Wikimedia Commons / Flickr sous licences Creative Commons) et les crédits sont listés dans `assets/PHOTO_CREDITS.md`. Les images Wikimedia/Flickr sont chargées depuis leurs URL publiques ; une connexion Internet est nécessaire. Elles illustrent les catégories et ne prétendent pas être des photos des événements fictifs eux-mêmes.
