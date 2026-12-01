# THE THINKERS SHOW — régie web (vote + écran + sons)

Un seul fichier, `index.html`, avec trois vues :

| Vue | Adresse | Appareil |
|---|---|---|
| **Public** | `https://…/` | téléphones des spectateurs (QR code) |
| **Écran** | `https://…/#screen` | PC branché au projecteur |
| **Régie** | `https://…/#admin` | iPad de la régie, branché aux enceintes |
| **Répétition hors ligne** | `https://…/?local#admin`, `?local#screen`, `?local` | tout dans le même navigateur, sans serveur |

Code admin : communiqué à l’équipe en privé (modifiable dans Régie › Réglages). Ne le publie pas.

## Le jour J

1. **Écran (PC du projecteur)** : ouvre `…/#screen`, clique « Start the show ». F = plein écran, H = cache la souris.
2. **Régie (iPad)** : ouvre `…/#admin`, entre le code, touche « Démarrer la régie ». Branche l'iPad aux enceintes et coupe le mode silencieux.
3. **Avant d'ouvrir les portes** : Réglages › « Remettre le show à zéro » (efface les votes des répétitions).
4. Ensuite, **une seule touche : SUIVANT ▶**. Chaque étape change l'écran, lance le bon son et gère le vote. Le vote se ferme tout seul à la fin du chrono.
5. À l'étape « Points » de chaque manche : touche **+1 (a deviné)** ou **+1 (a bluffé)**.

Tout reste pilotable à la main (colonne du milieu : vote, révélation, scores, scène affichée, bandeau) et les pads de sons se déclenchent d'une touche.

## Déroulé construit automatiquement (onglet Régie)

Avant le show (QR + musique) → Générique → Accueil → Entrée de Platon → Entrée d'Einstein → Face à face → Règles → pour chaque manche : Annonce, Description, Vote du public, Fin du vote, Avis du public, On ouvre la boîte, Verdict, Points → Classement final → Gagnant → Fin.

Les manches se préparent dans l'onglet **Manches** : qui ouvre la boîte, l'objet (en anglais, il s'affiche au verdict), vérité ou mensonge, et un aide-mémoire. Ces infos restent sur l'iPad, le public ne les voit jamais.

## Les sons

Les 16 sons (générique, entrées, suspense, buzzer, tambour, ding, trombone, applaudissements, rires, « ooh », victoire, fin…) sont **générés par le site** : rien à télécharger. Pour un vrai jingle ou de vrais rires, onglet **Sons › Importer** (MP3/M4A, par ex. Pixabay). Le fichier reste enregistré sur l'iPad. 6 emplacements « Perso » libres. Volume et boucle réglables par son.

Règle simple : un nouveau morceau de musique coupe le précédent en fondu ; les effets se superposent.

## Ce qui est protégé

- Le public ne peut voter que quand la régie ouvre le vote, une seule voix par téléphone (modifiable jusqu'à la fin du chrono).
- La répartition des votes reste cachée jusqu'à « Avis du public » (la régie la voit en direct).
- Toutes les actions de régie exigent le code admin, vérifié côté serveur.

## Technique

- Hébergement statique (GitHub Pages) + Supabase (projet `thinkers-show`, région Paris) pour l'état du show en temps réel et les votes.
- `sql/001_thinkers_show.sql` : tables `show_state` (1 ligne, lecture publique) et `votes` (aucun accès direct), fonctions `cast_vote`, `vote_count`, `admin_*` (code admin hashé bcrypt).
- Sources dans `src/` ; `python3 build.py` regénère `dist/index.html` (supabase-js et le QR code sont intégrés au fichier).
