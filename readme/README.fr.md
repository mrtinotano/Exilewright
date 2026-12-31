<p align="center">
  <img src="../site/img/logo.png" width="120" height="120" alt="Logo d'Exilewright">
</p>

<h1 align="center">Exilewright</h1>

<p align="center">
  <b>Un planificateur de build gratuit pour Path of Exile 2 (PoE2), avec calculateur de DPS et simulateur 3D, sous Windows et macOS.</b><br>
  Planifiez l'arbre des talents passifs, l'équipement, les gemmes et les soutiens avec les chiffres du jeu, puis testez le build face aux monstres du jeu. Avec un optimiseur, la vérification des prix par-dessus le jeu et un créateur de filtre d'objets.
</p>

<p align="center">
  <a href="https://github.com/mrtinotano/Exilewright/releases/latest"><img src="https://img.shields.io/github/v/release/mrtinotano/Exilewright?style=flat-square&label=version&color=d8b46a" alt="Dernière version"></a>
  <img src="https://img.shields.io/endpoint?url=https%3A%2F%2Fmrtinotano.github.io%2FExilewright%2Fdownloads.json&style=flat-square" alt="Téléchargements">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS-4a4a4a?style=flat-square" alt="Windows et macOS">
  <img src="https://img.shields.io/badge/languages-11-4a4a4a?style=flat-square" alt="Onze langues">
  <a href="../LICENSE"><img src="https://img.shields.io/github/license/mrtinotano/Exilewright?style=flat-square&color=4a4a4a" alt="Licence MIT"></a>
  <a href="https://ko-fi.com/adriamartin"><img src="https://img.shields.io/badge/Ko--fi-support%20the%20project-FF5E5B?style=flat-square&logo=ko-fi&logoColor=white" alt="Soutenir sur Ko-fi"></a>
</p>

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.pt.md">Português</a> ·
  <b>Français</b> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.th.md">ไทย</a> ·
  <a href="README.zh.md">繁體中文</a> ·
  <a href="README.tr.md">Türkçe</a>
</p>

<p align="center">
  <a href="https://mrtinotano.github.io/Exilewright/"><b>Site web</b></a> ·
  <a href="https://github.com/mrtinotano/Exilewright/releases"><b>Télécharger</b></a> ·
  <a href="https://github.com/mrtinotano/Exilewright/issues/new/choose">Signaler un bug</a> ·
  <a href="https://ko-fi.com/adriamartin">Faire un don</a>
</p>

<p align="center">
  <img src="../site/media/sim.webp" width="860" alt="Le simulateur : un groupe charge et se heurte à Mur de flammes, Comète et Nova de glace">
</p>

## Points forts
- **Planifiez un build :** arbre des talents passifs, Ascendance, équipement, aptitudes et soutiens, avec les chiffres qu'utilise le jeu.
- **Optimisez-le :** dépensez vos points de talent, choisissez vos soutiens et trouvez sur le site d'échange l'équipement qui apporte la statistique voulue.
- **Essayez-le en 3D :** un simulateur qui oppose votre build aux monstres du jeu, avec les effets d'aptitudes du jeu.
- **Des outils pour jouer :** un comparateur d'équipement et une vérification des prix par-dessus le jeu, ainsi qu'un créateur de filtres d'objets.
- **Dans les onze langues du jeu :** English, Español, Português, Français, Deutsch, Русский, 日本語, 한국어, ไทย,
  繁體中文 et Türkçe, avec la terminologie du jeu.
- **Privé :** ni compte, ni télémétrie ; vos builds restent sur votre ordinateur.

Tous les chiffres proviennent des données du jeu (voir `poe2_data/README.md`).

Projet de fan, sans lien avec Grinding Gear Games et non approuvé par celle-ci. Path of Exile, ses données et ses images sont © Grinding Gear Games ; la lecture des statistiques des soutiens provient de Path of Building Community (MIT). Voir `LICENSE` et `NOTICE.md`.

> **Version de jeunesse.** Exilewright est un outil récent : certaines choses ne fonctionnent pas encore tout à fait
> correctement et certains chiffres peuvent être inexacts. Il est amélioré aussi vite que possible. Si quelque chose
> vous paraît anormal, [ouvrez un ticket](https://github.com/mrtinotano/Exilewright/issues/new/choose).

## Sommaire
- [Installation](#installation)
- [Le planificateur](#le-planificateur)
- [Importation et exportation](#importation-et-exportation)
- [Optimiseur](#optimiseur)
- [Créateur de builds](#créateur-de-builds)
- [Chat IA](#chat-ia)
- [Par-dessus le jeu : comparateur d'équipement et vérification des prix](#par-dessus-le-jeu--comparateur-déquipement-et-vérification-des-prix)
- [Filtre d'objets](#filtre-dobjets)
- [Simulateur](#simulateur)
- [Paramètres](#paramètres)
- [Confidentialité](#confidentialité)
- [Retours](#retours)
- [Pour les développeurs](#pour-les-développeurs)
- [Soutenir le projet](#soutenir-le-projet)

## Installation
| Windows | macOS |
|---|---|
| [**Télécharger Exilewright-setup.exe**](https://github.com/mrtinotano/Exilewright/releases) | [**Télécharger Exilewright.dmg**](https://github.com/mrtinotano/Exilewright/releases) |

**Windows**
1. Téléchargez **Exilewright-setup.exe** depuis les [Releases](https://github.com/mrtinotano/Exilewright/releases/latest).
2. Lancez-le. Il ne demande pas de droits d'administrateur et ajoute Exilewright au menu Démarrer.

Windows peut signaler que l'application n'est pas reconnue, car elle n'est pas signée : « Informations complémentaires » → « Exécuter quand même ».
Pour la même raison, ne la téléchargez que depuis les Releases de ce dépôt (les boutons du [site web](https://mrtinotano.github.io/Exilewright/)
téléchargent les mêmes fichiers depuis cet endroit) : une copie provenant d'ailleurs ne peut pas être distinguée de la vraie
(voir [SECURITY.md](../SECURITY.md)).

**macOS**
1. Téléchargez **Exilewright.dmg** depuis les [Releases](https://github.com/mrtinotano/Exilewright/releases/latest).
2. Ouvrez-le et faites glisser Exilewright dans Applications. Il est signé et notarisé par Apple.

Sous macOS, vos builds sont conservés dans `~/Library/Application Support/Exilewright`, et la fenêtre par-dessus le jeu,
l'ouverture avec le système et l'importation depuis Path of Building 2 de votre compte ne sont disponibles que sous Windows.

- Il s'ouvre dans sa propre fenêtre (WebView2, un composant de Windows), avec la taille et la position de la dernière fois.
- Vos builds et vos paramètres sont conservés dans `%LOCALAPPDATA%\Exilewright`.
- **Mises à jour :** à l'ouverture, et lorsque sa fenêtre revient au premier plan (au plus toutes les trente secondes), il cherche
  une version plus récente. La barre supérieure l'indique alors, avec un bouton qui la télécharge et l'installe ; l'application se ferme
  et se rouvre toute seule.

## Le planificateur
**Panneau du personnage** (à gauche)
- Le niveau monte avec l'arbre, à raison d'un point de talent passif par niveau. Un vrai personnage reçoit aussi les points des
  quêtes : saisissez donc son niveau (un build importé depuis Path of Building 2 apporte le sien).
- Les résistances élémentaires subissent la pénalité du jeu selon le niveau de la zone (aucune au début, -60 % à partir du niveau 65),
  prise égale au niveau du personnage.
- **Récompenses de la campagne** liste ce que les quêtes laissent définitivement à un personnage (+100 d'Esprit, résistances, les choix
  de sanctuaires...), compté d'après le niveau de la zone de chacune.
- Les aptitudes d'aura (les Puretés, Discipline) accordent leurs résistances et leur bouclier d'énergie au niveau de leur gemme.

**Arbre des talents passifs** : les arbres de classe et d'Ascendance, avec les points de chacun des deux ensembles d'armes du jeu. Survolez un
talent pour voir ce qu'il change avant de le prendre ; cherchez-en un par son nom.

<p align="center"><img src="../site/media/tree.webp" width="820" alt="Recherche dans l'arbre des talents passifs et aperçu de ce qu'apporte un talent"></p>

<p align="center"><img src="../site/media/items.webp" width="820" alt="Collage d'un objet copié dans le jeu et aperçu de ce qu'il apporte"></p>

**Équipement** : une poupée d'équipement, comme l'inventaire du jeu.
- Les objets copiés dans le jeu avec Ctrl+C peuvent être collés.
- Les deux ensembles d'armes (onglets I et II) : les statistiques suivent l'ensemble en main, et une arme à deux mains apparaît dans les deux mains.

<p align="center"><img src="../site/media/skills.webp" width="820" alt="Gemmes d'aptitude avec leurs soutiens et les chiffres de chaque aptitude"></p>

**Aptitudes** : les gemmes d'aptitude et leurs soutiens, comme dans le jeu.
- Les soutiens ne se placent que là où le jeu l'autorise (types d'aptitudes, un seul par famille, capacité de soutien issue des attributs),
  et chacun s'applique aux parties d'une gemme qu'il peut soutenir.
- La qualité des gemmes fonctionne comme dans le jeu, qualités alternatives du Légionnaire Serti comprises.
- Chaque gemme est utilisée avec l'ensemble d'armes I, II ou les deux, comme le « Utilisé avec l'Ensemble d'armes : » du jeu.
- Les gemmes persistantes ont une case Activé, comme dans le jeu.
- Une aptitude que l'arme en main ne peut pas utiliser affiche ses chiffres avec cette arme et la raison ; elle n'a pas de DPS.
- Les aptitudes qui en déclenchent d'autres (Cri ancestral, Déclenchement lors de...) obtiennent un onglet par aptitude déclenchée dans le
  panneau de détails.

## Importation et exportation
Les deux se trouvent dans la barre supérieure.

- **Codes et liens Path of Building 2 :** pobb.in, poe.ninja, Maxroll et poe2db ; pastebin et rentry pour l'importation.
- **Builds enregistrés dans Path of Building 2** sur le même ordinateur. Pour récupérer un personnage de votre compte, importez-le
  là-bas, enregistrez-le et choisissez-le dans Importer.
- Une importation liste les aptitudes dans l'ordre du panneau d'aptitudes du jeu, avec les attaques que donnent vos armes (Frappe à la masse,
  la Grenade d'un canon...) dans leur ensemble d'armes.
- **Fichiers JSON**, pour déplacer des builds d'un ordinateur à l'autre.
- **Fichier .build pour le jeu** (Exporter) : enregistre le build pour le planificateur de builds intégré au jeu (0.5+, dans
  `Documents/My Games/Path of Exile 2/BuildPlanner`) : arbre, Ascendance et gemmes avec soutiens. Les niveaux de gemmes et l'équipement
  y figurent sous forme de notes, le format n'ayant pas de champs pour eux.

## Optimiseur
<p align="center"><img src="../site/media/optimizer.webp" width="820" alt="L'optimiseur dépensant les points de talent pour les dégâts d'une aptitude"></p>

Il a son propre onglet. Il travaille sur le build affiché pour un objectif précis : dégâts ou utilisations par seconde d'une aptitude, robustesse, vie,
bouclier d'énergie, armure, évasion, résistances...

- **Arbre des talents passifs :** dépense les points sur les talents qui améliorent le plus l'objectif, à partir de l'arbre actuel ou du
  départ de la classe. Il trouve de bons chemins, pas un meilleur chemin prouvé, et ne compte que ce que calcule le planificateur
  (les dix talents charnières qu'il sait calculer en entier, et les effets conditionnels tant que leurs Conditions sont
  cochées dans l'onglet Aptitudes).
- **Gemmes de soutien :** essaie tous les soutiens que l'aptitude peut recevoir, seuls et combinés, dans le respect des règles du jeu.
- **Équipement sur le site d'échange :** détermine ce que vaut chaque modificateur d'un emplacement, interroge le site d'échange officiel et
  classe les objets trouvés d'après ce qu'ils changent au build.
  - Sans connexion, le site n'accepte que des recherches simples : l'application demande donc les objets ayant le plus de chacun des
    meilleurs modificateurs. La recherche pondérée que fait Path of Building s'ouvre sur le site avec un seul lien.
  - Ou **Modificateurs choisis :** l'objet doit avoir chacun des modificateurs que vous choisissez, avec au moins la valeur que vous saisissez. L'onglet
    Équipement propose la même chose sous un objet.
  - L'application respecte les limites de débit du site, une recherche prend donc quelques secondes.

## Créateur de builds
<p align="center"><img src="../site/media/maker.webp" width="820" alt="Le créateur de builds faisant un Duelliste autour d'Hémorragie et de Taillade chargée"></p>

Un onglet à part. Il crée un personnage entièrement nouveau autour des aptitudes que vous listez :

- **Aptitudes :** une ou plusieurs, écrites dans n'importe laquelle des onze langues. Chaque aptitude qui inflige des
  dégâts reçoit ses propres soutiens ; l'arbre passif et l'équipement augmentent les dégâts de toutes, avec le même
  poids, et la résistance du personnage.
- **Classe et ascension :** choisissez-en une, seulement une classe (il essaie chacune de ses ascensions et garde la
  meilleure), ou laissez les aptitudes décider.
- **Le reste est calculé :** l'arme avec laquelle toutes les aptitudes peuvent être utilisées et qui leur inflige le plus
  de dégâts, l'arbre passif et les points d'ascension, l'équipement, les joyaux et les bonus d'Esprit.
  Si le mana d'une aptitude ne tient pas, le build le dit.
- **Testé dans le Simulateur :** le build y nettoie une carte de monstres et son boss. Ce que le test montre (la part passée à
  marcher, les altérations que ses coups maintiennent vraiment) revient dans son arbre et son équipement, et un soutien, un
  bonus ou une deuxième aptitude qui la nettoie plus vite sans mourir davantage est adopté.
- **Surprenez-moi !** fait de même autour d'une aptitude au hasard, avec la classe qui lui convient.
- **Il explique le build :** comment le jouer (les aptitudes, les effets persistants, le déplacement, ses dégâts et
  ses chiffres) et le pourquoi de chaque choix : les armes comparées, chaque ascendance essayée, les talents qui
  apportent le plus, chaque soutien par ce qu'il ajoute. Affiché à la création et gardé dans les notes du build.
- Cela prend quelques minutes, davantage avec plusieurs aptitudes (une dizaine pour deux). Le résultat est un nouveau
  build, enregistré et ouvert : celui que vous aviez ne change pas.

## Chat IA
<p align="center"><img src="../site/media/chat.webp" width="820" alt="Claude Code remplissant les deux châsses libres de Skewer avec les soutiens qui lui ajoutent le plus de dégâts"></p>

Un onglet à part, pour parler du build ouvert avec l'IA de votre choix. À chaque message, elle reçoit le build tel que
le planificateur le décrit : classe et ascension, passifs, aptitudes et soutiens, l'équipement avec ses modificateurs et
les chiffres du planificateur.

- **Sur cet ordinateur :** un serveur de modèles à vous, Ollama ou LM Studio. Rien ne quitte l'ordinateur.
- **Avec une clé d'API :** Claude (Anthropic), ChatGPT (OpenAI) ou Gemini (Google). Le fournisseur facture votre clé ;
  la clé est gardée sur cet ordinateur seulement et envoyée à ce fournisseur seulement.
- **Avec votre abonnement :** Claude Code (Claude Pro / Max / Ultra) ou Codex (ChatGPT Plus / Pro), le programme du fournisseur
  lui-même, que vous installez et auquel vous vous connectez dans un terminal. L'app lui transmet seulement vos
  messages : Claude Code fonctionne avec tous ses outils désactivés, Codex dans son bac à sable en lecture seule, dans
  un dossier vide.
- **L'IA modifie le build quand vous le demandez :** passifs avec leur chemin depuis ce que vous avez, classe et
  ascension, aptitudes et soutiens, équipement par son nom ou par son texte du jeu. Chaque changement est vérifié
  comme vos propres clics, et chaque série de changements est une étape d'Annuler (Ctrl+Z).
- **L'IA fabrique des objets et compare :** un objet rare ou magique avec les modificateurs que sa base peut avoir, à leur
  meilleure valeur ; pour choisir, elle essaie un changement et lit ensuite les chiffres du planificateur.
- **Ce qu'elle consomme :** chaque réponse affiche ses tokens ; avec une clé d'API, son coût approximatif au prix
  catalogue du fournisseur ; avec votre abonnement, la part des limites du forfait déjà utilisée et quand elles se
  renouvellent. **Arrêter** interrompt une réponse en cours.
- **Historique :** chaque conversation est gardée sur cet ordinateur, pour la rouvrir et la poursuivre, ou la
  supprimer quand elle ne vous intéresse plus.
- Ce que l'IA sait du jeu vient de son propre entraînement et peut être dépassé ; les chiffres du build viennent du
  planificateur.

**Le connecter** ([étape par étape sur le site](https://mrtinotano.github.io/Exilewright/fr/#ai-chat)) :
1. **Sur cet ordinateur :** installez Ollama ou LM Studio, téléchargez un modèle et laissez-le ouvert (dans LM Studio,
   démarrez aussi son serveur local). Choisissez-le dans **Connexion**, puis le modèle.
2. **Avec une clé d'API :** créez une clé chez Anthropic, OpenAI ou Google AI Studio. Choisissez ce fournisseur dans
   **Connexion**, collez la clé et cliquez sur **Enregistrer la clé**.
3. **Avec votre abonnement :** installez Claude Code ou Codex, lancez `claude` ou `codex` une fois dans un terminal et
   connectez-vous. Redémarrez Exilewright et choisissez-le dans **Connexion**.

## Par-dessus le jeu : comparateur d'équipement et vérification des prix
Les deux s'activent dans les Paramètres et fonctionnent avec le jeu en plein écran fenêtré (rien ne s'affiche par-dessus le plein écran
exclusif). Le résultat apparaît dans une petite fenêtre à côté du pointeur.

**Comparateur d'équipement** : un objet est-il meilleur que ce que porte le personnage ?
- Placez le pointeur sur un objet dans le jeu (au sol, dans l'inventaire ou le coffre, ou chez un marchand) et appuyez sur
  Ctrl+C. L'application place l'objet sur le build dans chaque emplacement où il va et calcule le build avec et sans lui.
- Le planificateur ne peut pas lire ce que porte le personnage ; il part donc de l'équipement du build : le premier objet copié
  pour un emplacement vide est pris pour celui qui est porté. Ou bien comparez plutôt avec l'Équipement du build.
- Sans aptitude dans le build, seules les défenses et les dégâts propres de l'arme sont évalués. Les modificateurs que le planificateur ne
  calcule pas sont listés comme non comptés.

<p align="center"><img src="../site/media/compare.png" width="440" alt="La fenêtre du comparateur : un casque face à celui que porte le personnage"></p>

**Vérification des prix** : placez le pointeur sur un objet et appuyez sur le raccourci (Ctrl+D sauf si vous le changez).
- L'application envoie un Ctrl+C au jeu et cherche sur le site d'échange officiel des objets comme le vôtre, à la manière d'Exiled Exchange 2 :
  le même unique, le même type d'arme ou d'armure, ou la même base, avec ses modificateurs et ses dégâts ou ses
  défenses, chacun au plus 10 % en dessous des vôtres (Paramètres : « Valeurs jusqu'à »).
- Elle liste ce que demandent les 5 moins chers (une annonce par vendeur) et un bouton qui ouvre la même recherche sur le site.
- **Les devises et les objets empilables** (runes, essences, présages, fragments...) sont évalués d'après le Marché d'échange du jeu
  ([poe2scout](https://poe2scout.com)) et l'échange en gros du site d'échange, avec la valeur de votre pile.
- **Les objets non identifiés, les gemmes d'aptitude et les pierres de téléportation** sont évalués par rapport à leurs semblables (base et niveau d'objet ; niveau et
  qualité ; palier et ce qu'apporte la pierre de téléportation).
- **Recherche approfondie** (Paramètres) : quand rien n'est trouvé, elle abaisse d'elle-même le minimum de chaque ligne, ou écarte une
  ligne, pour trouver les annonces les plus proches.

<p align="center"><img src="../site/media/price.png" width="478" alt="La fenêtre de vérification des prix : à quel prix un objet unique est proposé sur le site d'échange"></p>

**Avec une manette** : choisissez l'objet avec la manette, ne laissez le pointeur de la souris sur aucun objet et appuyez sur Ctrl+C ou sur le
raccourci au clavier. La fenêtre s'affiche alors en haut au centre de l'écran.

**Conçu pour suivre les règles de GGG** : une pression de touche, un objet. L'application ne lit jamais la mémoire ni l'écran du jeu et ne déplace jamais
la souris, comme le demandent [les règles de GGG pour les outils](https://www.pathofexile.com/developer/docs) ; il n'y a donc pas d'analyse de
tout l'inventaire.

## Filtre d'objets
<p align="center"><img src="../site/media/filter.webp" width="820" alt="Création d'une règle de filtre d'objets"></p>

Il a son propre onglet. Construisez un filtre règle par règle :
- **Ce qu'il détecte :** classes d'objets et bases issues des données du jeu, rareté, niveau de l'objet et de la zone, qualité, taille de l'ensemble,
  palier de pierre de téléportation.
- **Comment il s'affiche :** texte, couleurs de bordure et de fond, taille du texte, son de drop, faisceau lumineux, icône de la mini-carte.

Enregistrez-le directement dans `Documents/My Games/Path of Exile 2`, ou téléchargez-le. Dans le jeu : Options → Jeu → Filtre d'objets.

## Simulateur
Il a son propre onglet : les aptitudes de votre build face aux monstres du jeu dans une salle en 3D.

<p align="center"><img src="../site/media/sim2.webp" width="820" alt="Des aptitudes frappant des monstres dans le simulateur"></p>

### L'écran
Disposé comme celui du jeu : la sphère de vie et de bouclier d'énergie, le mana, l'Esprit et la Rage, vos effets bénéfiques et vos altérations avec les
icônes du jeu, et la barre d'aptitudes au milieu. Les infos d'une aptitude s'affichent quand le curseur la survole ; les touches se trouvent derrière le
bouton **?**.

Tant qu'il est ouvert, le panneau latéral n'affiche que ce qui change au fil du jeu (résistances, vitesse, dégâts subis, récupération,
dégâts sur la durée...), en vert quand cela monte et en rouge quand cela baisse, et en dessous les dégâts par seconde de chaque aptitude tels qu'ils sont maintenant.

Boutons dans la scène :
- **Ennemis** : le monstre à placer, son niveau, la carte, et une case qui les laisse immobiles comme des mannequins.
- **≡** : un journal de combat des derniers coups, morts et dégâts subis, avec le total de chaque aptitude.
- **Pause** : le temps, les ennemis et les statistiques s'arrêtent.

### Commandes
Choisies dans les Paramètres, comme les deux dispositions du jeu :

| | Cliquer pour se déplacer | W A S D |
|---|---|---|
| Déplacement | Clic (Déplacer est sur le clic gauche au départ) | W A S D |
| Barre d'aptitudes | Boutons gauche, du milieu et droit de la souris, Q W E R T | Boutons de la souris, Q E R T F |

- Chaque emplacement reçoit l'aptitude que vous y placez en cliquant dessus.
- **Ctrl+clic** place un ennemi, **Alt+glisser** fait tourner la caméra.
- Les flacons de vie et de mana sont sur **1** et **2**, et le changement d'ensemble d'armes utilise la touche du jeu.
- **Manette :** le stick gauche déplace, le stick droit vise (sinon l'ennemi le plus proche est la cible), A X Y RB RT LB LT
  et le clic du stick droit utilisent la barre, B fait rouler et la croix directionnelle boit les flacons. Le jeu garde ses assignations de manette
  dans son programme ; cette disposition est donc propre au simulateur.

### Ennemis et cartes
- Les ennemis sont les monstres du jeu, avec leur niveau, leur vie, leurs défenses et leur vitesse. Ils viennent vers vous dès que vous entrez dans
  leur portée d'agression ou que vous les frappez, et attaquent dès que vous êtes à leur portée.
- **Carte :** collez une pierre de téléportation du jeu (Ctrl+C dessus, dans n'importe quelle langue du jeu) ou choisissez son palier et
  ses modificateurs à la main. Le palier fixe le niveau des monstres ; les modificateurs des monstres s'appliquent à chaque ennemi et ceux des joueurs
  à votre personnage. Son Sol embrasé, frigorifiant et électrocutant est une zone de la salle qui vous inflige cet effet.
- Non simulés : les récompenses d'une carte et les malédictions qu'une zone jette de temps à autre sur les joueurs (leurs valeurs ne figurent pas dans
  les tables du jeu).

### Votre personnage
- **Aptitudes :** celles qui s'utilisent à la main vont dans la barre. Les persistantes (auras, hérauts, effets bénéfiques, créatures réservées, Déclenchement lors de...)
  sont actives tant que votre Esprit les couvre, dans l'ordre du build, et une aptitude dans une gemme méta est utilisée par celle-ci.
- **Se déplacer en utilisant une aptitude :** une aptitude qui vous immobilise le fait pendant toute sa durée d'utilisation ; une qui ne le fait pas vous ralentit de
  sa propre pénalité.
- **Mana et Rage :** chaque utilisation coûte son mana, tel que Path of Building 2 le calcule, et le mana se régénère au
  rythme du build. La Rage se gagne comme l'indique le build, augmente les dégâts d'attaque et se perd après 4 s sans en gagner.
- **Flacons et charmes :** une gorgée dépense ses charges et se récupère sur sa durée, et les morts les remplissent selon la
  rareté du monstre. Les charmes s'utilisent d'eux-mêmes quand leur condition se produit (gelé, embrasé, étourdi...).
- **Ce qui vous frappe :** les coups des monstres infligent les altérations du jeu (embrasement, électrocution, frigorification, gel, étourdissement massif, saignement, poison)
  selon vos seuils, votre évitement et vos réductions. Votre armure, votre évasion, votre déviation, votre blocage et vos résistances comptent.

### Vos coups
- Les coups infligent les dégâts propres de l'aptitude après les défenses du monstre : armure, évasion, résistances et pénétration.
- **Altérations et états** suivent les règles du jeu et les seuils de chaque monstre : électrocution, embrasement, frigorification, gel, étourdissement,
  saignement, poison, Bris d'armure, Foudroiement, Verrouillé, Mutilation, Aveuglement, Entrave, Exposition...
- **Malédictions et marques** appliquent les effets de leur gemme (moindres sur les monstres plus rares).
- **Les conditions comptent :** les bonus de l'arbre et de l'équipement contre un ennemi dans un état (gelé, à pleine vie, rare...) et
  quand vous êtes vous-même dans un état (a tué récemment, à vie basse, encerclé...).

### Aptitudes aux mécaniques propres
Chaque aptitude suit les chiffres de sa propre gemme : chaînes, projectiles, mèches, délais de malédiction, durées, délais de recharge, charges. Beaucoup
ont aussi leurs propres mécaniques, par exemple :
- **Totems et créatures :** le monstre du jeu que chaque gemme fait apparaître, à son niveau, avec sa propre attaque ou son propre sort, sa vie et
  vos modificateurs de créatures. Les ennemis plus proches d'une créature que de vous l'attaquent.
- **Effets bénéfiques au sol :** Étendards, Sceaux, Sol consacré, Lignes telluriques.
- **Énergie et déclenchements :** Déclenchement lors de... et les Évocations gagnent de l'énergie selon la Puissance de monstre de l'ennemi et déclenchent leur sort.
- **Sol et ce qui est laissé derrière :** cristaux de glace, tourbillons et trombes, Sol irrégulier, fissures, lances du Champ de lances,
  Cage d'ossements, pustules de Prolifération toxique, noyaux de cadavres.
- **Consommer un état ou une charge :** Déchirure élémentaire, Explosion calamiteuse, Tir d'élite, Brise-os, Drain d'altérations, les Éruptions.
- **Explosions à la mort ou à la détonation :** Explosion cadavérique, Détonation des vivants, Héraut du sang, Peur écrasante, Répulsion.

Quand les données du jeu omettent une valeur (une durée, un nombre), le code le signale dans un commentaire `note:`. Un chiffre qui
utilise une valeur propre au simulateur plutôt que celle du jeu est précédé d'un « ~ ».

### Des aptitudes qui ressemblent à celles du jeu
Plus de quatre-vingt-dix aptitudes utilisent les effets, couleurs, rythmes et formes du jeu, tirés de ses fichiers d'effets et vérifiés
d'après ses vidéos d'aptitudes. Les aptitudes pas encore faites utilisent un effet plus simple de leur élément.

## Paramètres
Ils ont leur propre onglet :
- Le raccourci de la vérification des prix, la ligue, les vendeurs et le ±%, et le comparateur d'équipement.
- Les touches du simulateur.
- Général : ouvrir au démarrage de Windows, seulement une icône dans la zone de notification (pas de bouton dans la barre des tâches), et la langue.

## Confidentialité
- Ni comptes, ni télémétrie, ni analyses.
- Vos builds et vos paramètres restent sur votre ordinateur (`%LOCALAPPDATA%\Exilewright`). Le fichier `log.txt` qui s'y trouve contient ce qui s'est mal passé
  lors de la dernière exécution, et ne quitte jamais votre ordinateur.
- L'application consulte GitHub pour savoir s'il existe une version plus récente d'elle-même, et ne la télécharge que si vous choisissez de mettre à jour.
- Tout le reste ne sort que lorsque vous le demandez : un build importé ou partagé via le site que vous choisissez (pobb.in,
  poe.ninja, Maxroll, poe2db, pastebin, rentry), le site d'échange officiel quand vous évaluez un objet ou cherchez de l'équipement,
  et poe2scout quand vous évaluez une devise ou un objet empilable.
- Le chat IA envoie vos messages et le build ouvert uniquement à l'IA que vous connectez : un serveur de modèles sur
  votre ordinateur, le fournisseur dont vous avez enregistré la clé d'API (Anthropic, OpenAI, Google ; la clé reste sur
  votre ordinateur et ne va qu'à ce fournisseur), ou le programme du fournisseur auquel vous vous êtes connecté avec
  votre abonnement (Claude Code, Codex).

## Retours
Vous avez trouvé un bug, un chiffre qui ne correspond pas au jeu, ou vous avez une idée ?
[Ouvrez un ticket](https://github.com/mrtinotano/Exilewright/issues/new/choose) (il y a un formulaire pour chaque cas).

Le projet n'accepte pas les pull requests : elles sont fermées automatiquement, merci donc d'écrire un ticket à la place.

## Pour les développeurs
### Lancer depuis les sources
- `python serve.py` sert le planificateur sur http://127.0.0.1:8765 pour un navigateur (`start.cmd`, ou
  `python serve.py open`, l'y ouvre aussi).
- `python serve.py app` l'ouvre dans sa propre fenêtre (nécessite `pip install pywebview`).
- Les builds créés dans le navigateur restent dans le navigateur : transférez-les avec Exporter et Importer.
- Les données dont l'application a besoin (`poe2_data/available/`, images comprises) sont dans le dépôt : elle fonctionne donc dès le clonage.
- La superposition par-dessus le jeu nécessite un Python avec tkinter ; hors de Windows, lancez le serveur avec
  `python3 serve.py overlay`.

### Construire la release
`packaging/build_app.py` produit `dist/Exilewright/Exilewright.exe`, un zip portable et l'installateur (`packaging/installer.iss`, qui nécessite
Inno Setup 6). Il faut Python 3.14 (python.org) et pywebview, dans les versions de `packaging/requirements.txt` (voir le début de
`packaging/build_app.py`). Sous macOS, il produit `dist/Exilewright.app` et `dist/Exilewright.dmg`, avec
`packaging/requirements-mac.txt` : le workflow manuel `.github/workflows/mac.yml` le construit, le signe et le fait notariser. La version est `VERSION` dans
`serve.py` : le titre de la fenêtre, la vérification des mises à jour et l'installateur la prennent de là.

### Régénérer les données après un patch du jeu
Nécessite Path of Exile 2 installé.
```
cd poe2_data/_tool
npm i
node extract.mjs "C:/Program Files (x86)/Steam/steamapps/common/Path of Exile 2" ..
python -I available.py
python -I uniques.py
python -I mutated.py
python images.py "C:/Program Files (x86)/Steam/steamapps/common/Path of Exile 2"   # needs Pillow
python -I pob2.py
```
- Tout provient des tables du jeu, dans ses onze langues : gemmes avec leurs statistiques par niveau, objets, uniques,
  arbre des talents passifs et monstres du simulateur.
- `available.py` se termine par une auto-vérification qui échoue si un patch renomme une colonne dont il a besoin.
- `pob2.py` lit dans Path of Building 2 les deux choses que les tables ne disent pas : ce que font les statistiques de chaque soutien au
  calcul (`pob2.json`) et le numéro du site d'échange pour chaque modificateur d'objet (`trade_mods.json`).

`AGENTS.md` décrit l'organisation du projet et ses règles, à l'intention des assistants de programmation.

## Soutenir le projet
Exilewright est gratuit. S'il vous aide et que vous souhaitez remercier ce travail, vous pouvez
[m'offrir un café sur Ko-fi](https://ko-fi.com/adriamartin). Merci !

<a href="https://ko-fi.com/adriamartin"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-Ko--fi-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white" alt="M'offrir un café sur Ko-fi"></a>
