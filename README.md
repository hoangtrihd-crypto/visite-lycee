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

## Version 7 : mon personnage (essai)

Dans `v7/` : la v6 (elle charge la map de `v6/`) + un personnage pour chaque joueur.
- `v7/personnage.html` : éditeur (silhouette, taille, tête, haut, bas, chaussures, couleurs, photo du visage). Enregistré dans le navigateur (`localStorage`, clé `lycee-perso`) ; la photo ne quitte pas l'appareil.
- Dans la visite : touche B ou bouton « Vue » pour se voir de dos (3e personne), molette pour la distance.
- `v7/perso/` : 3 personnages Tripo riggés sur le même squelette, découpés en pièces (`*.labels.json`), animations marche / repos. Fabrication : `outils/personnages/LISEZMOI.txt`.
- Interface en vietnamien (demande de LE : les joueurs sont vietnamiens). three.js minifié : `lib/three.module.min.js` (même r170).
- Kính VR : « Kính điện thoại » (écran partagé + gyroscope) et WebXR, vue à la première personne, tự chạy forcé, panneau 3D (chuỗi + thanh thời điểm) devant les yeux.

## v9 — đá cầu dans la map (interface en vietnamien)

`v9/` = la visite de la v7 (map de la v6, personnage) + le jeu de đá cầu de la v8, jouable n'importe où :
touche **K** ou bouton « ⚽ Đá cầu ở đây » → le sân est un cercle autour de l'endroit où l'on se tient (rayon réglable,
alerte si un mur est trop près). Le jeu travaille en mètres dans un groupe `san` (×39,37 vers les unités Hammer) ;
pendant la partie, le rig de la caméra prend la place et l'échelle du sân. Réglages communs : angle de vue (FX.fov),
écart / taille des images du kính (lycee-casque). En kính điện thoại : boutons « ✕ Thoát kính » et « ☰ Menu ».

## v10 — Cờ tướng vỉa hè (interface en vietnamien)

`v10/` : jeu de cờ tướng (échecs chinois) en 3D sur un trottoir vietnamien : tabourets en plastique rouges, table basse en plastique bleue, bàn cờ en bois, ấm trà et trà đá.
- `decor.js` : décor et objets (tout est modélisé en code, textures dessinées sur canvas). `moteur.js` : règles complètes (perft 44 / 1920 / 79666) + moteur alpha-bêta ; `ia.js` : le moteur dans un Worker.
- `cotuong.js` : la partie (contre l'ordinateur dễ / vừa / khó, ou à deux sur le même appareil), annuler, conseil, biên bản en notation vietnamienne, partie sauvegardée dans `localStorage` (`cotuong-v10-van`).
- `chu.woff2` : les 18 caractères chinois des pièces et du fleuve, extraits de LXGW WenKai TC (SIL OFL 1.1).

## v29 — cửa sổ và cửa lớp 3D (fenêtres et portes des classes)

`/v29/` = v28 + 163 fenêtres et portes en 3D (vantaux vitrés, imposte, grille en fer forgé relevée sur une photo de la salle B214), à la place des portes peintes sur les murs. Les murs sont percés et l'intérieur des salles existe.
- `outils/cua_mo_hinh.py` : modèles (S, H, N = fenêtres à 4, 6, 2 vantaux, D = porte ; mêmes vantaux dans toute l’école : fenêtre 0,30 × 1,21 m, porte 1,22 × 2,54 m), version proche et lointaine → `v29/cua/cua.glb`, `loai.json`.
- `outils/cua_ban_do.py` : murs à percer, salles, collisions, **angle d'ouverture de chaque vantail** (`KIEU_SO`, `KIEU_CUA`, choix par salle ; aucun vantail ne dépasse de plus de 23 cm dans le couloir) et couleur par bâtiment (`MAU` : brun « nâu cánh gián » pour le long bâtiment de 3 étages, blanc laiteux ailleurs).
- `outils/cua_anh_sang.py` : lumière de 7 h sur les murs neufs, dans les salles et sur chaque ouverture → `phong.glb`, `tuong_*.jpg`, `cua_lop.json` (positions, angles `goc`, lumière), atlas `v29/cong/lm_*.jpg`.
- `outils/vis.py v14 v29/cua/vis.bin v29/cua` : table de visibilité avec les murs percés.
- `v29/cua_lop.js` : dessin (InstancedMesh), touche E, appui long → curseurs d'angle ; `__cua.dat(i, [angles])`. Les angles changés par un joueur restent sur son appareil (`localStorage` `lycee-cua`).
- Lumière des portes (LE, 23/12) : `cua_anh_sang.py` calcule une petite carte par face de vantail et de cadre (`cua_d/i.png`), deux fois pour les portes (fermée, ouverte), mélangées selon l’angle ; `bong.png` = ombres des moulures. Les fenêtres ne s’ouvrent plus avec E.
- Portes lointaines (LE, 23/12) : au-delà de `PERF.xacua` mètres (50 par défaut, Cài đặt → Hiệu năng, `PERF.anh`), chaque ouverture est une image de 2 triangles, photographiée dans le jeu depuis le modèle 3D (`chupCua` dans `cua_lop.js`).
- Ombres des véhicules (`xe.js`) : silhouette vue du soleil, une image par modèle et par pas de 5°, gardée en mémoire ; `nang_duong.png` = où la rue est au soleil. Le soir, les véhicules s’assombrissent avec la carte (v30).
- Allégé (LE, 22/12) : Cài đặt → Hiệu năng → « Nan hoa cửa bằng sắt 3D » (`PERF.nan`, décoché d’office sur téléphone : la grille est une image transparente même de près) et « Kính cửa phản chiếu sân trường » (`PERF.kinh` : un cube de la cour photographié une seule fois, une face par image, sans les joueurs).

## v28 — hai trụ cổng trường (les piliers du portail)

`/v28/` = v27 + les deux piliers du portail refaits d'après une photo ancienne, à la place des deux blocs lisses de la map CS.
- `outils/tru_cong.py` : modèles faits en code dans Blender (bpy), 704 + 624 triangles, une texture chacun → `v28/cong/tru_*.glb`.
- `outils/tru_cong_anh_sang.py` : lumière de 7 h sur les piliers + ombres au sol corrigées autour du portail → `v28/cong/` (atlas `lm_*.jpg` propre à la v28, le reste de la map vient de `v14/`).
- `tru_cong.js` : placement ; `game.js` : anciennes faces cachées, boîtes de collision ajustées (`TRU_CU`).
- Les véhicules (`xe/*.glb`) sont lus dans `v27/`.

## v26 — bàn ghế lớp học, viết tay lên bàn (écrire à la main sur les tables)

`/v26/` = v25 + 12 tables et bancs d'écolier dans la salle de classe du dernier étage, d'après deux photos de la classe.
- `outils/ban_ghe.py` : modèle fait en code (table 218 triangles, banc 132, une seule texture) → `v26/lop/ban_ghe_lop.glb`.
- Aussi dans `/v27/` (mêmes fichiers `lop/`, lus dans `v26/`).
- `ban_hoc.js` : placement (InstancedMesh, 3 dessins), collisions, et dessin à la main (souris, doigt, stylet ; deux doigts = zoom). On n'efface que ses propres traits.
- Firebase : nœud `vetban/{b1…b12}/{trait}`, règles à coller : `outils/firebase/rules_v26.json` (= v25 + `vetban`). Sans elles, les traits restent sur l'appareil et repartent plus tard.

## v25 — loa trường (musique sur le haut-parleur de l'école)

`/v25/` = v24 + un haut-parleur au bord du toit, côté cour : n'importe qui envoie une chanson à quelqu'un ou à toute l'école (☰ → 📻 Loa trường, appui long sur le haut-parleur, ou menu sur une personne).
- `nhac.js` : file d'attente commune (messages du chat « Cả trường » avec un champ `nhac`, chaque client calcule le même horaire), distance, murs, interface, lecteurs YouTube / SoundCloud / mp3.
- `nhac_am.js` : son des mp3 par Web Audio (haut-parleur métallique, échos, réverbération), compression des mp3 dans le navigateur (mono 24 kHz, 40 kbit/s, 6 min max) avec `lame/lamejs.js` (@breezystack/lamejs 1.2.7, LGPL-3.0, non modifié, https://github.com/shijinyu/lamejs, LAME : https://lame.sourceforge.net).
- YouTube et SoundCloud : le navigateur ne laisse régler que le volume (pas d'écho). YouTube doit rester visible (200 × 200 px au moins) : il se tait dans le casque.
- mp3 : nœud Firebase `nhac/{uid}/{0-2}`, règles à coller : `outils/firebase/rules_v25.json` (= v20 + `nhac`).

## v13 — mượt hơn (performances)

`/v13/` = la v12 (même jeu, même salle Firebase) dessinée plus légèrement :
- textures regroupées en `DataArrayTexture` (une par taille puissance de 2) → beaucoup moins de dessins par image (≈3–5× moins que la v12) ;
- map découpée en morceaux par case (2048 unités les murs, 1280 les modèles) → seuls les morceaux devant la caméra et dans le « tầm nhìn » sont dessinés ; petits objets et herbe disparaissent plus tôt ;
- table de visibilité précalculée `v13/vis.bin` (comme le vis de CS 1.6) : `python3 -I outils/vis.py v6 v13/vis.bin` (~5 min, embreex) ; à refaire si le découpage de `game.js` change ;
- reflet du lac : seulement si l'eau est à l'écran, sans petits objets ni herbe, plus de boucle « l'eau se reflète elle-même » ;
- panneau Cài đặt → « Hiệu năng » : độ phân giải, tầm nhìn, phản chiếu hồ (đẹp / nhẹ / tắt), cỏ nhỏ, bóng nhân vật, bỏ vật bị che ;
- bảng thông số (FPS, giật, lần vẽ, tam giác, GPU) : touche I ou F3 (aussi ajouté à la v12 pour comparer, `thongso.js`).

## v12 — chơi nhiều người (multijoueur)

`/v12/` : v11 + plusieurs joueurs dans la map (Firebase, projet `nths-50520`, Realtime Database asia-southeast1, connexion anonyme).
On voit les autres marcher (leur personnage, nom au-dessus), chat (Entrée), viser quelqu'un + clic → menu (nhắn riêng, mời đánh cờ),
invitation acceptée → la table de cờ tướng apparaît entre les deux et les coups passent par le réseau. Touche O : liste des joueurs, nom, lien d'invitation (`?gap=<uid>`).
Fichiers : `v12/reseau.js` (Firebase, ou `?reseau=local` = onglets d'un même navigateur via BroadcastChannel, pour tester), `v12/multi.js`, `v12/config_firebase.js`, `lib/firebase.js` (SDK 11.10 empaqueté avec esbuild). Règles de la base : `outils/firebase/rules.json`.

## v11 — cờ tướng dans la map

`v11/` = la v9 (visite + đá cầu) + cờ tướng n'importe où : touche **C** ou « ♟ Đánh cờ ở đây » → table, deux tabourets et bàn cờ (décor et règles de `v10/`) posés devant soi (refus si moins de ~2 m libres). Mon personnage et l'adversaire (ordinateur ou 2e joueur sur la même machine) sont assis (pose par orientation des os, bras qui va jouer la pièce). « Đứng dậy » : la table et les deux joueurs restent en place, la partie est gardée (`localStorage` `cotuong-v11-ban`) ; revenir près et appuyer sur C pour se rasseoir. Code : `v11/cotuong_map.js`.

## v30 — sân khấu trường (la scène de l'école)

`/v30/` = v29 + une scène devant le mur bleu de la terrasse du mât. Auvent « Tiên học lễ - Hậu học văn », rampe de projecteurs, toile de fond, public et crépuscule n'apparaissent que pendant un programme (☰ → 🎮 Game → Sân khấu).

- `v30/san_khau.js` : décor, projecteurs, crépuscule, présentatrice, programmes (gameshow, ca nhạc, buổi lễ, video, ảnh chung). `sk_phong.js` : toile / écran (canvas 1280×720). `sk_am.js` : sons synthétisés.
- `v30/do_vui.js` + `v30/cau_hoi.json` : gameshow en 3 manches contre 2 bạn máy. Ajouter une ligne dans `cau_hoi.json` = une question de plus.
- `v30/anh_chung.js` : photo souvenir commune, complétée au fil des visiteurs. Firebase `anhchung/{id}/tt` et `anhchung/{id}/nguoi/{uid}` ; règles `outils/firebase/rules_v30.json` (version courte à coller : `rules_v30_ngan.json`). Sans ces règles, la photo reste dans le navigateur.
- `v30/khan_gia.js` + `v30/khan_gia/` : public (personnes 3D allégées de près, images cuites au lancement de loin). Recuire : `outils/khan_gia/nuong.cjs` (serveur local sur 8123, variable `MESHOPT` = chemin de `meshoptimizer/index.js`).
- `v30/sk_yt.js` : YouTube sur la toile. Le lecteur officiel (iframe) est posé au-dessus du canvas et déformé (matrix3d) pour suivre les 4 coins de la toile ; en casque plastique (écran partagé) deux lecteurs, le droit muet se recale sur le gauche (`taoDong`) ; pas en WebXR.
- `sk_chung.js` : programme partagé. L'hôte écrit son état dans sa présence (`joueurs/{uid}.sk`, aucune règle Firebase nouvelle) ; chaque visiteur est invité (« Vào xem ») et reconstruit la scène chez lui (vidéo YouTube/Dropbox recalée par `taoTheo`, tempo, textes, gameshow en spectateur). Vidéo locale = non partagée. Chaque spectacle est un monde à part (`cungTg` dans `multi.js`) : seuls l'hôte et ses spectateurs se voient ; plusieurs hôtes en même temps possibles. Les autres restent dans le monde commun, arrêtés par un mur invisible autour de la scène (`chan`, `VUNG` dans `san_khau.js`). Gameshow : 4 places, l'hôte garde règles et scores, les candidats distants répondent par leur présence (`k`, `c`, `luc`), les places vides sont tenues par la machine. `choTrong` / `tachNguoi` (`game.js`) : personne n'apparaît ni ne reste au même endroit.
- Carte, lumières, portes : lues dans `../v14/`, `../v29/cong/`, `../v29/cua/`.

### v30 : listes de vidéos, avance rapide, applaudissements

- `sk_phim.js` : barre de temps et ±10 s (seul l'hôte ; les spectateurs suivent), liens enregistrés par navigateur (`lycee-phim`), liste commune de l'école.
- Liste commune = `v30/phim_truong.json` (`[{ "l": "yt:ID", "ten": "Titre" }]`) + Firebase `phim/`. Écriture réservée aux gestionnaires : `khoa` (code choisi par LE, créé à la main dans la console, illisible par tous) puis `quanly/{uid}`. Changer `khoa` retire tous les droits. Règles : `outils/firebase/rules_v30_ngan.json`.
- 👏 coupe seulement les applaudissements et les cris du public.
- Haut-parleur de l'école : la vidéo YouTube passe sur un petit écran dans le ciel (`nhac_troi.js`, à la verticale du joueur, taille apparente de 195 m à 500 m), masqué quand un toit ou un mur le cache.  En mode casque téléphone, un lecteur par œil (son coupé à droite).
- Le mur invisible n'existe plus que dans le monde d'un programme (spectateurs hors de la scène) ; dans le monde commun, la cour reste libre.
- 🔁 répète la vidéo (ou toute la file). Un lien de playlist YouTube est lu par `docDs` (sk_yt.js) puis joué vidéo par vidéo par l'hôte ; « ▶ Phát hết » joue une liste enregistrée. Les spectateurs ne reçoivent que la vidéo en cours.

### v30 : playlist et répétition sur le haut-parleur (`nhac.js`)
- Lien YouTube avec `list=` → « 📃 Phát cả playlist » ; case « 🔁 Lặp lại » pour une chanson (YouTube, SoundCloud, mp3) ou toute la playlist.
- Aucune règle Firebase nouvelle : la machine de l'expéditeur garde la liste (`chuoi`, copie dans sessionStorage) et poste la chanson suivante 12 s avant la fin de la précédente (message `nhac` avec `tiep: 1` et `pl { ten, i, n, lap }`, non affiché dans le chat). Les chansons des autres s'intercalent donc normalement.
- Vidéos bloquées, en direct ou de plus de 10 min : sautées. L'expéditeur quitte l'école → arrêt après la chanson en cours. Passée par vote : arrêt tout de suite pour une chanson répétée, à la deuxième de suite pour une playlist.
- Charge machine : la durée de la vidéo suivante n'est mesurée que dans la dernière minute, une vidéo toutes les 4 s au plus (chaque mesure ouvre un lecteur YouTube) ; lecteur du ciel en 480 × 270 (YouTube choisit la définition d'après cette taille), masqué hors champ ; réessais de plus en plus espacés, quatre au plus.

### v30 : ⏮ rejouer la vidéo / la chanson précédente
- Scène (`san_khau.js`, `videoTruoc`) : recule dans la playlist, puis dans les vidéos déjà projetées pendant ce programme (`daXem`, fichiers locaux compris) ; s'il n'y en a pas, reprend la vidéo au début. Hôte seulement.
- Haut-parleur (`nhac.js`, `phatLui`) : dans sa propre playlist, recule d'une chanson ; sinon renvoie la chanson précédente dans la file, tout de suite si la chanson en cours est à soi, sinon après elle.

### v30, v31 et v32 : photo commune, places
- `anh_chung.js` : `choDep` choisit une place libre à l'arrivée, `dayRa` rend solides les personnes déjà photographiées (10 u), `cheNhau` prévient quand un visage en cache un autre (étiquette « Bạn »). Une personne déjà photographiée encore présente n'est dessinée qu'une fois (`__daChup`, multi.js).
- Revoir la photo : `vao({ xem })` = vue seule (télécharger, lien, reprendre) ; lien `?anh=<id>` (`moLinkAnh`) ; `theoDoi` prévient ceux qui sont déjà dans une photo quand quelqu'un s'y ajoute (dernier vu dans localStorage `lycee-anhxem`).
- `construire` (perso.js) : appeler `objet.updateMatrixWorld(true)` après avoir placé un personnage et avant un `maj` unique, sinon la hauteur des pieds est fausse.

### v30, v31 et v32 : lien direct vers un ca nhạc
- Bouton « 🔗 Chia sẻ link » (`chiaSeCa`, san_khau.js) → `?ca=yt:ID`, `?ca=pl:PLAYLIST[:ID]` ou `?ca=<lien Dropbox>`, avec `tu` (uid), `ten`, `lap=1`. Codage dans `maCa` / `docCa` (sk_phim.js).
- À l'ouverture (`window.__ca`, index.html) : un seul bouton « ▶ Vào nghe », pas de formulaire obligatoire. `traiterLienArrivee` (truong.js) appelle `SK.moLinkCa` : si quelqu'un joue déjà ce morceau (d'abord l'expéditeur) on rejoint son spectacle, sinon on ouvre le sien.

### v30 : ca nhạc et vidéo, un seul lecteur
- `san_khau.js` : « Chiếu video » et « Ca nhạc » partagent lecteur, file, ⏮, 🔁, listes et état partagé (`coMay`, `ttPhim`, `nutVideo`). Il ne reste que le décor, le public et la lumière qui diffèrent.
- `capMan` (chaque image) décide de l'écran en ca nhạc : vidéo du programme, sinon vidéo YouTube du haut-parleur (`REG.loaMan`, transmis aux spectateurs dans `sk.ml` ; coins donnés par `SK.gocLoa` à `nhac_troi.js`), sinon le groupe. Écran visible = les 3 artistes sont cachés et le tissu est uni.
- Pendant une vidéo du programme, le haut-parleur se tait pour ceux qui la regardent (`SK.coPhim`). `sk.tn` = heure du rythme (avant : `t`, pris maintenant par la vidéo).

## Version 31 : hồ Bạch Đằng đúng kích thước thật

Dans `v31/` : la v30 + le lac à sa vraie taille (rive OpenStreetMap, © contributeurs OpenStreetMap, ODbL), ciel refait depuis la photo 360° d'origine de LE (redressée de 3°), rive d'en face posée exactement au bord de l'eau (`v31/ho/`, fabriqué par `outils/ho_that.py`).
- Le bouton « 📺 Hình : màn sân khấu / trên trời » vaut pour le haut-parleur et pour la vidéo du programme (`SK.phimTroi` → `nhac_troi.js` ; un fichier vidéo est dessiné dans la scène). Au ciel, les artistes restent visibles. Même code dans v30 et v31.

## Version 32 : bầu trời xanh, mây trắng

Dans `v32/` : la v31 + ciel au choix (Cài đặt đồ họa → Bầu trời, `localStorage` `lycee-troi`) : deux photos HDR 360° de Poly Haven (CC0, `v32/troi/`, fabriquées par `outils/troi_xanh.py`) ou la photo d'origine du lac.

### v33 : animations Tripo (marche, course, saut) + 💃 Động tác

Dans `v33/` : la v32 avec la marche, la course et le saut d'origine de Tripo pour tous les personnages (la marche « text to motion » de la v16 faisait zombie) : `chargerBiblio('../v9/perso/', null, '../v15/perso/', '../v15/perso/')`. Menu ☰ → 💃 Động tác (touche N) : 97 animations Tripo (`v33/dong_tac/*.glb`, squelette seul, chargées à la demande, `outils/hoat_hinh_tripo/`), vues par les autres joueurs (champ réseau `dt`).

Ca nhạc de la v33 (`v33/nhom_nhay.js`) : une chanteuse et 8 danseurs garçons et filles (4 sur téléphone, bouton 💃 Nhóm nhảy) enchaînent les 6 danses et les 4 chants de Tripo. Tout est calculé depuis le numéro de temps partagé (`den.nhip`), donc tous les spectateurs voient le même geste. Tempo lent / moyen / rapide : trois listes d'animations ; le tempo est deviné d'après le titre, réglable (🐢 / Vừa / 🐇, 🥁), retenu par chanson (`lycee-nhip`) et transmis dans le lien `?ca=…&nhip=`. `perso.js` : `chuoi()` mélange plusieurs clips, `HA` abaisse dance_02, 03 et 05 qui flottent dans la source Tripo. Bouton 🎧 Nghe nhịp (`v33/do_nhip.js`) : écoute 12 s (son de l'onglet via `getDisplayMedia` sur Chrome/Edge PC, micro ailleurs, `captureStream` pour un fichier vidéo) et calcule le BPM et la phase dans le navigateur, rien n'est envoyé ; « Đếm n » bascule entre le tempo et son double ou sa moitié. Vidéo sur la scène : écran plus petit et plus haut, au-dessus des danseurs.

### v34 : hội thao, élèves aux balcons des couloirs

Dans `v34/` : la v33 + ☰ → 🎮 Game → 🏅 Hội thao (ou `?hoithao=1`). Des élèves se tiennent derrière les garde-corps des trois étages et de la galerie au-dessus du hội trường, d'après les photos de LE.
- `v34/khan_dai.js` : segments de garde-corps (`LAN`, coordonnées Hammer), placement (poteaux et murs évités avec `trace`), couleurs des hauts (`AO`), densité (`MUC_DONG`), 3D de près et images cuites au lancement de loin, applaudissements, bras levés et têtes dans le shader, collision avec le joueur (`chan`).
- `v34/hoi_thao.js` : programme et fenêtre de réglage ; local à chaque navigateur pour l'instant.
- `v34/khan_dai/nguoi.bin` : 20 silhouettes (6 tenues, 6 postures), refait par `outils/khan_dai/nuong.cjs` (serveur local sur 8123, variable `MESHOPT`). Texture partagée avec `v33/khan_gia/nguoi.jpg`.
- Lus dans `../v33/` : ciel, animations, bàn giáo viên, lame.

### v34 : la nuit du concert (ca nhạc)
- `v34/ca_dem.js` : faisceaux de ciel sur les deux tours en brique, feux d'artifice au-dessus du lac. 13 modèles de bombes, 12 types de tableaux de 8 s ; tableau, couleurs, places et instants sont tirés d'une graine = numéro du tableau sur l'horloge partagée, donc tous les spectateurs voient la même chose et aucun tableau ne revient.
- `v34/khan_dai.js` (public du hội thao) sert aussi au concert : couloirs + perron près de la tour ronde (`THEM`), appelé par `HT.demCa(muc|false)`.
- `v34/khan_gia.js` `taoDenTay()` : bâtons lumineux bas, hauteurs variées, et flashs de téléphone, communs à la cour et aux couloirs.
- Boutons du panneau : « 🎆 Pháo hoa » (local) et « 🌊 Ra bờ hồ ngắm ».

### v35 : kéo co (tir à la corde) et cầu lông (badminton)

Dans `v35/` : code de la v34 (concert compris) + ☰ → 🎮 Game → 🏅 Hội thao → 🪢 / 🏸. Les données restent dans `../v33/` et `../v34/khan_dai/`.
- `v35/vdv.js` : athlète. Corps Tripo au repos, jambes et bras par IK à deux os ; chaque pied est planté au sol et ne bouge que pendant un pas (glissement mesuré : 0).
- `v35/keo_co.js` : force = précision sur le « ta! » (≤ 0,08 s = 100, ≥ 0,3 s = 0) × endurance ; hors rythme = on glisse ; +20 % si toute l'équipe est ≥ 65 ; 2 m = une manche, 2 manches gagnantes.
- `v35/cau_long.js` : volant avec traînée (`duongBay`, identique sur toutes les machines), tir calculé par `tinhCu`, robot à trois niveaux (`MUC`), 11 points. Celui qui reçoit décide si le volant est tombé ; l'hôte tient le score.
- `v35/the_thao.js` : menu, caméra, touches, sons, réseau. État de la partie dans `joueurs/{uid}.tt` (aucune nouvelle règle Firebase). Les places vides sont tenues par la machine.

### v36 : spectacle de lumière sur le bâtiment

Dans `v36/` : code de la v35 + ☰ → 🎮 Game → 🎵 Ca nhạc. Données toujours lues dans `../v14/`, `../v29/`, `../v33/`, `../v34/`.
- `v36/den_toa.js` : rubans LED (`DAY`, 129 segments en coordonnées Hammer) sur poteaux, garde-corps, bords de dalle, toit, enseigne et tour carrée, d'après le tracé de LE. 4128 lampes calculées en JS (< 0,5 ms) dans une petite texture, un seul dessin sans branche. 12 tableaux (`MAN`), 16 temps chacun, tirés du numéro de temps : tous les spectateurs voient la même chose. Le choix de l'hôte part dans `sk.toa`.
- `v36/khoi.js` : fumée de scène (nappe, jets) et fumée des feux d'artifice, un seul dessin, éclairée par les projecteurs et les éclats.
- `v36/ca_dem.js` : troisième groupe de faisceaux au-dessus de « HỌC » (`COT`), faisceaux plus larges.
- `v36/cua_lop.js` : pendant un spectacle, toutes les portes et fenêtres sont des images.
- Chỗ đặt màn hình (LE chọn, 2026-12-29 ; v36, v37, happy-new-year) : `REG.man` = `san` / `tren` (trên bảng chữ) / `kin` (kín mặt sân khấu, tường LED hai bên) / `phong` (bỏ mái che), hình chữ nhật trong `CHO.man*`, chọn ở ô `#skMan` ; người xem theo chỗ người mở chọn (trường `man`).
- `xa` (LE chọn số 4 trong 4 ảnh, 2026-12-29) : màn hình rộng 240 m ở xa trên trời, sau pháo hoa. `CHO.manXa` = tâm (hệ Hammer), `rong`, `huong` (xoay ngang, độ), `cui` (cúi xuống sân, độ) ; `manXa()` tính các trục, `gocChieu()` cho góc trình phát. Khói pháo hoa khi đó còn 12 % (`KH.mong`), vì LE không nhìn thấy video.
- Tiếng vỗ tay (2026-12-29) : bản thu thật CC0, hai tệp `v30/am/vo_tay_1.mp3`, `vo_tay_2.mp3` phát xen kẽ, v30 đến v37 ; riêng ca nhạc không có tiếng vỗ tay (LE).
- Khán giả đứng (2026-12-29) : điện thoại xếp đông như máy tính (`dong`), ít ghế thì thêm hàng đứng cho tới x -1240 (`choSan`) ; tải hỏng thì `hoi_thao.js` thử lại ba lần.
- Link Suno (2026-12-29) : `docSuno`, `taoSuno` trong `sk_yt.js`. Trình phát nhúng `suno.com/embed/{mã}?autoplay=1` thay chỗ trình phát YouTube. Suno không cho điều khiển từ ngoài : dừng rồi phát là nghe lại từ đầu, không tua, chỉ bài có ghi `dai` ở bảng `SUNO` mới tự lặp lại hoặc sang bài sau. Link rút gọn `suno.com/s/…` không đọc được, trừ những link ghi ở bảng `NGAN`.
- SoundCloud (2026-12-29) : `docSC`, `hoiSC`, `taoSC` trong `sk_yt.js`, trình phát chính thức + Widget API (tua, dừng, lặp đủ cả ; link rút gọn hỏi qua `soundcloud.com/oembed`). MP3 : `chieu` trong `san_khau.js`, link mp3 bất kỳ hoặc tệp trong máy, màn hình hiện tên bài ; nhiều người cùng nghe thì chỉ link Dropbox.
- YouTube như màn hình thật : trình phát nằm dưới canvas (`sk_yt.js` `datSau`, z-index -1), canvas có alpha, `V.lo` khoét lỗ trong suốt đúng chỗ màn hình ; hòa màu cộng không được tăng alpha (vá `gl.blendFunc` trong `game.js`), rồi vẽ xong mới đặt alpha = độ sáng ở vùng lỗ (`sua` trong `san_khau.js`), vì trình duyệt bỏ ánh sáng ở điểm ảnh alpha 0. Trình phát trở lại phía trước khi tạm dừng, đang tải, có quảng cáo, đeo kính VR, hoặc khi tắt nút « 🌫 Che được màn hình » (quy định của YouTube không cho che trình phát).
- `v36/game.js` : `doHo` / `hoKhuat` = requête d'occlusion sur l'eau ; si aucun pixel du lac n'est visible, le reflet (environ 1/3 de l'image dans la cour sur Iris Xe) n'est pas calculé. Pendant un spectacle de nuit, arbres et objets passent en version légère à plus de 8 m. Le ciel est dessiné après tous les objets opaques, à l'infini (`z = w`) : tout nouvel objet opaque doit donc écrire la profondeur, sinon le ciel le recouvre.

### v37 : toute la ville de Hải Dương autour de l'école

Dans `v37/` : code de la v36 + `thanh_pho.js` et `tp/thanh_pho.json` (2,5 Mo, produit par `outils/thanh_pho/ghep.py`). Les murs invisibles des bouts de rue sont retirés, on sort de la map par Thanh Niên (nord, sud), Canh Nông → Hai Bà Trưng, Quang Trung, Nguyễn Văn Tố, et Chu Văn An. La map de l'école est à l'échelle ; la rangée de maisons de la v6 (Canh Nông, Quang Trung, Nguyễn Văn Tố), posée par erreur juste après la ruelle, est reculée au chargement d'environ 70 m vers l'ouest, derrière la vraie rue Hai Bà Trưng (`tp/doi.json`, `outils/thanh_pho/doi.py`). Un bloc par toit, sol plat à z = 24, eau bordée de murs invisibles. Hors de l'école la vue porte trois fois plus loin.

Vue d'en haut (`v37/tren_cao.js`, bouton 🗺, touche 0) : toute la ville, glisser = se déplacer, molette / deux doigts = zoom, clic droit = tourner et incliner, clic sur un endroit puis « Xuống đây » = y descendre. L'image n'est redessinée que si quelque chose change ; de loin, les rues sont repassées au trait sur un calque 2D.

## Ca nhạc : bảng nút gọn và link chỉ xem (2026-12-29, v36 và v37)

- Bảng ca nhạc có bốn nút : « Chỉnh tempo », « Chỉnh hiệu ứng sân khấu », « Chọn video », « Chia sẻ link » (`moCon()` trong `san_khau.js`). Không còn nhạc nền và nút Loa trường ở đây.
- Link chỉ xem : `?ca=…&chi=1`. `window.__chi` đặt trong `index.html` : ẩn menu, tin nhắn, game, chặn phím tắt, không nối máy chủ (chế độ `local`), bài hát tự lặp lại, không ra khỏi sân (`SAN`), đứng ở `choChi()`. Đây là giới hạn của giao diện, không phải khóa bảo mật.
- Link riêng (kho `hoangtrihd-crypto/happy-new-year`, địa chỉ hoangtrihd-crypto.github.io/happy-new-year) : là một trang nhẹ, chỉ có sân trường đêm ca nhạc (17 MB thay vì 55 MB), mở sẵn « Happy New Year » của ABBA, nghe được ngay trong lúc tải, dán được link khác, danh sách có sẵn ở `happy-new-year/ds_nhac.json`. Cách làm : `outils/ca_nhac_rieng/DOC.md`.
- Dây đèn trên tòa nhà (`den_toa.js`, v36 và v37) chạy đến hết dãy nhà phía phố, thêm góc nối, tháp gạch tròn, mái hiên trên thềm và mái tôn dọc sân, theo các đường anh LE vẽ.
