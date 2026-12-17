# Visite du lycée en 3D

Visite à la première personne du lycée Nguyễn Trãi (Hải Dương), dans le navigateur, à partir de la map Counter-Strike 1.6.

**Jouer :** https://hoangtrihd-crypto.github.io/visite-lycee/

- Déplacement ZQSD / WASD / flèches, souris pour regarder, Espace pour sauter, Maj pour courir.
- Curseur d'heure : soleil, ombres et couleur du ciel selon l'heure.
- Points d'intérêt (`points.json`) et souvenirs des visiteurs (texte + liens).
- Mode VR sur Android avec un casque (bouton « Mode VR »).

## Fichiers
- `index.html`, `game.js` : le jeu (Three.js, dans `lib/`).
- `map.json`, `map.txt`, `tex/` : la map convertie (géométrie, collisions, textures, modèles).
- `points.json` : les points d'intérêt (x, y, z en unités Hammer, rayon, titre, texte).
- `outils/` : la chaîne de conversion (.rmf + .wad + .mdl → web), voir `outils/LISEZMOI.txt`.


## Version 2 : lumière précalculée

Dans `v2/` : même jeu, mais la lumière (soleil, ciel, rebonds, ombres) est calculée à l'avance pour 15 heures clés à l'équinoxe (`outils/bake.py`, Embree). Le jeu mélange les deux heures qui encadrent l'heure choisie : pas d'ombres en temps réel, donc plus léger pour le téléphone.
