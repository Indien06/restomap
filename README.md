# RestoMap — Carte des restaurants et de leurs avis

Projet de groupe du cours **8WEB101 – Conception et programmation de sites Web** (UQAC, automne 2026).

RestoMap affiche sur une carte les restaurants autour de la personne utilisatrice. Chaque restaurant est un rond dont la couleur dépend de sa note moyenne. En cliquant sur un rond, on voit la fiche du restaurant, les avis déjà laissés, et on peut donner son propre avis.

**Site en ligne : https://indien06.github.io/restomap/**

## Équipe

| Membre | GitHub | Partie principale |
|---|---|---|
| Dane Wangni Ngatchouo | [danescott667](https://github.com/danescott667) | Avis (Supabase : lecture, envoi, note moyenne), formulaire et vérification, géolocalisation, couleurs des ronds et légende, design de la page |
| Avinash Passoubady | [Indien06](https://github.com/Indien06) | Carte Leaflet, récupération des restaurants (Overpass), fiche d'un restaurant, serveur de secours et sauvegarde des restaurants, QR code, bulle au survol |

## Fonctionnalités
- **Carte interactive** (Leaflet + OpenStreetMap), centrée sur la **position de la personne** (géolocalisation du navigateur).
- **Restaurants autour de soi** (rayon de 1,5 km) récupérés avec l'API **Overpass** (restaurants et restauration rapide).
- **Fiche d'un restaurant** au clic : nom, adresse, note moyenne et liste des avis.
- **Donner son avis** : une note de 1 à 5 et un commentaire (300 caractères maximum), enregistrés dans Supabase. La moyenne et la liste se mettent à jour tout de suite.
- **Couleur selon la note moyenne** : vert (4 ou plus), orange (de 2 à moins de 4), rouge (moins de 2), gris (pas encore noté), avec une légende.
- Si la position est **refusée**, un message s'affiche et la carte montre quand même les restaurants autour de Chicoutimi.
- **Bulle au survol** d'un rond : nom du restaurant et note moyenne. Le rond sélectionné grossit.
- **Message de chargement** pendant la recherche des restaurants.
- **Fiabilité** : si le serveur Overpass principal ne répond pas, un serveur de secours est utilisé. La dernière liste de restaurants est sauvegardée dans le `localStorage` et réaffichée si aucun serveur ne répond.
- **QR code** (bouton 📱 dans l'en-tête) pour ouvrir le site sur un téléphone. Il se ferme avec le bouton, la touche Échap ou un clic sur le fond.
- **Version mobile** : sur téléphone, la page défile automatiquement jusqu'à la fiche après un clic sur un rond.

## Technologies

| Rôle | Choix |
|---|---|
| Interface | HTML, CSS, JavaScript |
| Carte | [Leaflet](https://leafletjs.com) 1.9.4 et les tuiles [OpenStreetMap](https://www.openstreetmap.org) |
| Liste des restaurants | API [Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API) (données OpenStreetMap) |
| Avis et notes | [Supabase](https://supabase.com) (PostgreSQL), bibliothèque `supabase-js` |
| Position | API Geolocation du navigateur |
| Hébergement | GitHub Pages |

Il n'y a pas de serveur à nous : le navigateur communique directement avec Overpass et Supabase.

## Structure du projet

```
RestoMap/
├── index.html              Page principale (carte, légende, fiche, formulaire, QR code)
├── css/
│   ├── style.css           Styles de la page et version mobile
│   └── legende.css         Couleurs de la légende
├── img/
│   └── qrcode-restomap.png QR code du site
├── js/
│   ├── couleurs.js         Couleur selon la moyenne, coloration des ronds
│   ├── supabase.js         Création du client Supabase
│   ├── carte.js            Carte, requête Overpass, ronds, fiche, sauvegarde localStorage
│   ├── avis.js             Lire les avis, calculer la moyenne, ajouter un avis
│   ├── geolocalisation.js  Fonction obtenirPosition()
│   ├── position.js         Centre la carte sur la personne et charge les restaurants
│   ├── formulaire.js       Vérification et envoi de l'avis, moyenne et liste des avis
│   └── qrcode.js           Ouverture et fermeture de la fenêtre du QR code
└── test-*.html             Pages de test de chaque partie (Supabase, couleurs, géolocalisation, formulaire)
```

Ordre de chargement des scripts : `supabase-js` (CDN) → `leaflet.js` (CDN) → `couleurs.js` → `supabase.js` → `carte.js` → `avis.js` → `geolocalisation.js` → `position.js` → `formulaire.js` → `qrcode.js`.

## Base de données (Supabase)

| Table | Colonnes principales | Rôle |
|---|---|---|
| `avis` | `restaurant_id`, `note` (1 à 5), `commentaire`, `created_at` | Les avis laissés sur les restaurants |

Les restaurants eux-mêmes ne sont pas dans Supabase : ils viennent d'OpenStreetMap (Overpass). `restaurant_id` est l'identifiant OpenStreetMap du restaurant.

### Sécurité
- La clé présente dans `supabase.js` est la clé **publique**. Elle peut être visible dans le code du navigateur.
- Les noms de restaurants, adresses et commentaires sont affichés avec `textContent` (et non `innerHTML`) pour éviter l'injection de code (XSS).
- Le formulaire vérifie la note (entre 1 et 5) et la longueur du commentaire (300 caractères maximum) avant l'envoi.

## Utilisation

1. Ouvrir le site : https://indien06.github.io/restomap/ (ou scanner le QR code avec un téléphone).
2. Accepter ou refuser la géolocalisation : dans les deux cas, des restaurants s'affichent.
3. Regarder la couleur des ronds (voir la légende) ou survoler un rond pour voir son nom et sa note.
4. Cliquer sur un rond pour ouvrir la fiche du restaurant et lire les avis.
5. Choisir une note, écrire un commentaire, puis cliquer sur « Envoyer ».

## Tester en local

Ouvrir le dossier dans VSCodium (ou VS Code) et lancer `index.html` avec l'extension **Live Preview** / **Live Server**. Les pages `test-*.html` permettent de tester chaque partie séparément.

## Pistes d'amélioration
- Filtrer les restaurants par note ou par type de cuisine
- Rechercher un restaurant par son nom
- Comptes utilisateurs (Supabase Auth) pour modifier ou supprimer ses propres avis
- Ajouter des photos aux avis (Supabase Storage)
- Héberger notre propre serveur Overpass ou une liste de restaurants dans Supabase pour ne plus dépendre des serveurs publics
