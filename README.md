# THE THINKERS SHOW — régie web (vote + écran + sons)

Un seul fichier, `index.html`, avec quatre vues :

| Vue | Adresse | Appareil |
|---|---|---|
| **Public** | `https://dypaab.github.io/thinkers-show/` | téléphones des spectateurs (QR code) |
| **Écran** | `…/#screen` | PC branché au projecteur |
| **Régie** | `…/#admin` | iPad de la régie, branché aux enceintes |
| **Conducteur imprimable** | `…/#conducteur` | à imprimer pour l'équipe |
| **Répétition hors ligne** | `…/?local#admin`, `?local#screen`, `?local` | tout dans le même navigateur, sans serveur |

Code admin : communiqué à l'équipe en privé (modifiable dans l'onglet Réglages). Ne le publie pas.

## Le jour J

1. **Une semaine avant au plus tard, ouvre la régie une fois.** Supabase met en pause les projets gratuits restés 7 jours sans activité.
2. **Écran (PC du projecteur)** : ouvre `…/#screen`, clique « Start the show ». F = plein écran, H = cache la souris.
3. **Régie (iPad, dans Safari, pas depuis un raccourci sur l'écran d'accueil)** : ouvre `…/#admin`, entre le code, touche « Démarrer la régie » (tu dois entendre un « whoosh »). Le mode « écran toujours allumé » ne fonctionne que dans Safari.
4. **Son : branche l'iPad aux enceintes avec un câble** (jack ou USB-C). Le Bluetooth ajoute environ 0,2 s de retard, ce qui décale les effets.
5. **Avant d'ouvrir les portes** : Réglages › « Remettre le show à zéro ».
6. Ensuite, **SUIVANT** (ou Espace, flèche droite, ou une télécommande de présentation).

Après une mise à jour du site, GitHub peut mettre jusqu'à 10 minutes à servir la nouvelle version : recharge la page.

## Déroulé construit automatiquement

**Écran de régie simplifié** : l'onglet « Show » n'affiche que l'étape en cours, le gros bouton SUIVANT, les votes en direct et les scores. Le reste (liste des étapes, sons à la main, écran projeté, vote manuel) est rangé dans des tiroirs à ouvrir si besoin. Musique calme H24 : elle ne s'arrête jamais toute seule. Quand une autre musique ou un son du public (applaudissements, rires, ooh, coffre) joue, elle baisse, puis reprend son volume quand il s'arrête. Seuls « Stop sons » ou le bouton « Musique calme ON/OFF » la coupent. Les autres musiques (entrées, début de manche, suspense, tambour, générique, victoire) tournent en boucle jusqu'à ce que tu les arrêtes ou passes à l'étape suivante ; applaudissements, rires, ooh et coffre restent des sons courts. Bouton « Ouvrir / Fermer le vote » toujours visible. Panneaux APPLAUSE / LAUGH / OOOH / OPEN THE BOX avec leur son, sons rapides et « + Ajouter mon son ». Photos : déposer img/plato.jpg et img/einstein.jpg dans le dépôt pour remplacer les dessins.

Avant le show (QR + musique) → Générique animé → Accueil → Entrée de Platon → Entrée d'Einstein → Face à face → Règles (musique en fond) → pour chaque manche : Annonce, **Description + vote ouvert** (musique calme, le public vote pendant qu'ils parlent), **Musique de suspense** (le vote reste ouvert), **Fin du vote**, Avis du public (lu par le présentateur), **Choix du candidat**, On ouvre la boîte, Verdict, Scores → Le public en chiffres → Classement final → **Mort subite (seulement en cas d'égalité)** → Gagnant → Fin (avec le générique de l'équipe).

- **Points automatiques** (règle de Box of Lies) : à l'étape « Choix », tu touches ce que dit le candidat (TRUTH ou LIE). Au verdict, s'il a deviné juste il marque 1 point, sinon c'est celui qui a décrit l'objet qui marque. Les boutons de correction restent disponibles.
- **« Décide sur scène »** (onglet Préparer) : comme dans la vraie émission, le candidat choisit en direct de mentir ou non ; au verdict tu touches VRAI ou FAUX.
- **Vote** : sans chrono par défaut (tu le fermes avec SUIVANT). Avec un chrono, un tic-tac sonne pendant les 5 dernières secondes et le vote se ferme tout seul.

## Faire réagir la salle

- **Panneaux** APPLAUSE! / LAUGH! / OOOH! / CHEER! / SILENCE… : s'affichent 3 s en grand sur l'écran, comme les panneaux lumineux des plateaux télé. À utiliser avec modération : de vrais rires valent mieux que des rires enregistrés.
- **Réactions du public** (bouton ON/OFF) : les téléphones peuvent envoyer 👏 😂 😮 🔥, qui flottent sur l'écran.
- **Téléphones** : chacun voit s'il a eu raison, sa série de bonnes réponses et, à la fin, son niveau (« Genius », « Philosopher » ou « Still in the cave »).

## Les sons

17 sons générés par le site (générique, entrées, suspense, tic-tac, buzzer, tambour, coffre, ding, trombone, applaudissements, rires, « ooh », victoire, fin…). Pour en remplacer un : onglet **Sons › Importer** (MP3/M4A, ex. Pixabay). Le fichier reste sur l'iPad.

- Un nouveau morceau de musique coupe le précédent en fondu ; les effets se superposent.
- **« Musique basse (parole) »** baisse la musique quand quelqu'un parle (automatique pendant les règles et les diapos).
- Si le son disparaît après un verrouillage de l'iPad : reviens sur la page, la régie relance le son toute seule ; sinon touche « Tester le son ».

## Mise en scène (conseils)

- **Placement** : présentateur à droite vu du public, candidats face à face au centre, boîtes sur une table entre eux, écran derrière.
- **Lumière** : éclaire d'abord les visages, ensuite le décor. Deux lampes de chaque côté suffisent.
- **Prononciation** (pièges classiques des francophones) : les « th » (*think, truth, the*) et les « h » aspirés (*host, hello*). *Plato* se dit « PLAY-toe », *Einstein* « AÏN-staïn ».

## Fiches personnages (faits vérifiés, pour les blagues)

- **Platon** : de son vrai nom Aristoclès ; « Platon » viendrait de « large » (ancien lutteur). Fondateur de l'Académie d'Athènes. Se méfiait de l'écriture, qui selon lui affaiblit la mémoire : idéal pour se moquer d'une clé USB ou d'un téléphone. Allégorie de la caverne → casque de réalité virtuelle.
- **Einstein** : ne portait pas de chaussettes, jouait du violon, naviguait très mal, a travaillé à l'office des brevets et a même breveté un réfrigérateur. Son prix Nobel récompense l'effet photoélectrique, pas la relativité. Beaucoup de citations qu'on lui prête sont fausses : il peut s'en plaindre sur scène.

## Technique

- Hébergement : GitHub Pages. Base de données temps réel : Supabase (projet `thinkers-show`, région Paris ; offre gratuite : 200 connexions simultanées, largement assez pour une classe).
- `sql/001_thinkers_show.sql` : tables `show_state` (lecture publique) et `votes` (aucun accès direct), fonctions `cast_vote`, `vote_count`, `admin_*` protégées par le code admin (haché bcrypt).
- Les réactions passent par Supabase Realtime en mode « broadcast » : seul l'écran les reçoit.
- Sources dans `src/` ; `python3 build.py` regénère `dist/index.html`.
