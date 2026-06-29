# Documentation du projet — Flux Maximum

Projet de visualisation et comparaison d'algorithmes de flot maximal (Ford-Fulkerson et Push-and-Relabel), réalisé dans le cadre du Printemps des Sciences ULB 2025.

---

## Table des matières

1. [Vue d'ensemble](#1-vue-densemble)
2. [Architecture générale](#2-architecture-générale)
3. [Comment démarrer le logiciel](#3-comment-démarrer-le-logiciel)
4. [Arborescence complète](#4-arborescence-complète)
5. [Dossiers — rôle et contenu](#5-dossiers--rôle-et-contenu)
6. [Fichiers — description détaillée](#6-fichiers--description-détaillée)
   - [Racine du projet](#racine-du-projet)
   - [src/frontend/ — Interface web D3.js](#srcfrontend--interface-web-d3js)
   - [src/python/ — Backend Python](#srcpython--backend-python)
7. [Format des données](#7-format-des-données)
8. [Dépendances](#8-dépendances)

---

## 1. Vue d'ensemble

Le projet implémente le **problème de flot maximum** appliqué à un réseau de distribution d'eau en ville. L'idée centrale : un réseau de tuyaux relie des maisons (sources d'eau) à une station d'épuration (puits), chaque tuyau ayant une capacité maximale. L'objectif est de calculer le débit maximum qu'on peut faire transiter de la source vers le puits.

Le projet se compose de **deux parties indépendantes** :

| Partie | Technologie | Objectif |
|---|---|---|
| **Frontend** (`src/frontend/`) | JavaScript + D3.js | Démo interactive pour le grand public (Printemps des Sciences) |
| **Backend** (`src/python/`) | Python | Algorithmes, visualisation Tkinter, benchmarks |

Les deux parties **ne communiquent pas entre elles** — ce sont deux programmes distincts qui implémentent les mêmes algorithmes dans deux langages différents.

---

## 2. Architecture générale

```
Partie Frontend (JavaScript)
┌────────────────────────────────────────────────────┐
│  index.html  ──►  main.js (GraphApp)               │
│                       │                            │
│              ┌────────┴────────┐                   │
│          Graph.js          Renderer.js             │
│         (modèle)            (vue D3)               │
│              │                  │                  │
│         ┌────┴────┐        ContextMenu.js          │
│       Node.js   Link.js                            │
│                                                    │
│      FordFulkerson.js (algorithme)                 │
│      graphs/*.json   (données)                     │
│      images/*.png    (icônes)                      │
└────────────────────────────────────────────────────┘

Partie Backend (Python)
┌────────────────────────────────────────────────────┐
│  graph_creation.py  ──►  graph_data.txt            │
│  (App Dash, création)         │                    │
│                               ▼                    │
│  graph_execution.py  ──►  graph_window.py          │
│  (point d'entrée Tkinter)    (fenêtre)             │
│                               │                    │
│              ┌────────────────┴────────────┐       │
│    ford_fulkerson.py      push_relabel.py  │       │
│    (algorithme FF)        (algorithme PR)  │       │
│              └────────────────┬────────────┘       │
│                          visualisation.py          │
│                          (rendu Matplotlib)        │
│                                                    │
│  report.py  ──►  data/*.txt  (benchmarks)          │
│  graph_generator.py  (génération de graphes)       │
└────────────────────────────────────────────────────┘
```

---

## 3. Comment démarrer le logiciel

### Prérequis

- Python 3.10 ou plus récent
- Un navigateur moderne (Chrome, Firefox, Edge)
- Les dépendances Python installées :

```bash
pip install -r src/python/requirements.txt
```

---

### Option A — Démo interactive (Frontend D3.js) ← recommandé pour une démo publique

C'est la démo conçue pour le Printemps des Sciences. Elle tourne dans le navigateur et est la plus visuelle.

```bash
cd src/frontend
python3 -m http.server 8080
```

Puis ouvrir **http://localhost:8080** dans un navigateur.

> Le serveur HTTP local est obligatoire. Ouvrir `index.html` directement avec `file://` ne fonctionne pas car le navigateur bloque les requêtes `fetch()` vers les fichiers JSON locaux pour des raisons de sécurité.

**Ce que tu peux faire dans l'interface :**
- Choisir un graphe parmi les onglets : Petit, Moyen, Ville, Problème, Vide
- (Re)calculer le flux maximum → affiche le résultat et le temps de calcul
- Animer le flux (gouttes d'eau qui circulent dans les tuyaux)
- Afficher ou masquer les tuyaux inutilisés, la source abstraite, les capacités
- Ajouter une maison ou une intersection
- Clic droit sur un nœud ou un tuyau → menu contextuel (lier, changer capacité, supprimer)
- Déplacer les nœuds par drag-and-drop
- Zoomer et se déplacer dans le graphe

---

### Option B — Visualisation Tkinter (Backend Python)

Interface de bureau pour visualiser le résultat des algorithmes sur un graphe personnalisé.

**Étape 1 — Créer un graphe avec l'app Dash (facultatif si `graph_data.txt` existe déjà)**

```bash
cd src/python
python3 graph_creation.py
```

Ouvrir **http://localhost:8050**, dessiner le graphe (ajouter nœuds et arêtes, saisir les capacités), puis cliquer **Confirmer**. Cela génère le fichier `graph_data.txt` dans `src/python/`.

**Étape 2 — Lancer la visualisation**

```bash
cd src/python
python3 graph_execution.py
```

Une fenêtre Tkinter s'ouvre avec le graphe dessiné. Deux boutons permettent de calculer le flot maximal avec Ford-Fulkerson ou Push-and-Relabel et d'afficher le résultat.

---

### Option C — Benchmarks (comparaison de performance)

```bash
cd src/python
python3 report.py
```

Affiche dans le terminal les temps d'exécution des deux algorithmes sur 6 graphes de grande taille (500 à 5000 sommets). Aucune interface graphique.

---

## 4. Arborescence complète

```
flowproject-main/
├── .gitignore                        ← Fichiers exclus du suivi git
├── README.md                         ← Présentation du projet
├── DOCUMENTATION.md                  ← Ce fichier
└── src/
    ├── frontend/                     ← Démo interactive JavaScript
    │   ├── index.html                ← Point d'entrée de la démo
    │   ├── main.js                   ← Contrôleur principal
    │   ├── style.css                 ← Styles de l'interface
    │   ├── graph/                    ← Logique métier JS
    │   │   ├── Graph.js              ← Modèle de données du graphe
    │   │   ├── Renderer.js           ← Rendu SVG avec D3.js
    │   │   ├── FordFulkerson.js      ← Algorithme Ford-Fulkerson (JS)
    │   │   └── models/               ← Classes de données
    │   │       ├── Node.js           ← Nœud du graphe
    │   │       ├── Link.js           ← Arête du graphe
    │   │       └── ContextMenu.js    ← Menu clic droit
    │   ├── graphs/                   ← Graphes prédéfinis (données JSON)
    │   │   ├── optimized-small.json  ← Petit graphe (chargé par défaut)
    │   │   ├── optimized-medium.json ← Graphe moyen
    │   │   ├── city.json             ← Grand graphe "ville"
    │   │   └── fix-the-problem.json  ← Graphe "problème"
    │   └── images/                   ← Icônes des nœuds
    │       ├── waterfall.png         ← Source (IN)
    │       ├── house.png             ← Maison (consommateur)
    │       ├── plate.png             ← Intersection
    │       ├── station.png           ← Station d'épuration (puits OUT)
    │       └── splash.png            ← Animation de flux (goutte d'eau)
    └── python/                       ← Backend Python
        ├── requirements.txt          ← Dépendances Python
        ├── ford_fulkerson.py         ← Algorithme Ford-Fulkerson (Python)
        ├── push_relabel.py           ← Algorithme Push-and-Relabel (Python)
        ├── visualisation.py          ← Rendu Matplotlib/NetworkX
        ├── graph_window.py           ← Fenêtre principale Tkinter
        ├── graph_execution.py        ← Point d'entrée Tkinter
        ├── graph_creation.py         ← App Dash (création de graphe)
        ├── graph_generator.py        ← Générateur de graphes aléatoires
        ├── report.py                 ← Script de benchmarks
        └── data/                     ← Graphes de benchmark (grands)
            ├── graph_500_700_1_100.txt
            ├── graph_500_1000_1_100.txt
            ├── graph_1000_1500_1_100.txt
            ├── graph_1000_4000_1_100.txt
            ├── graph_5000_6000_1_100.txt
            └── graph_5000_10000_1_100.txt
```

---

## 5. Dossiers — rôle et contenu

### `src/frontend/`
Contient l'intégralité de la démo interactive conçue pour le Printemps des Sciences. C'est une application web qui tourne entièrement dans le navigateur, sans serveur backend. Elle utilise la bibliothèque D3.js pour le rendu SVG et les interactions.

### `src/frontend/graph/`
Le cœur logique du frontend. Contient le modèle de données (`Graph.js`), le moteur de rendu (`Renderer.js`), l'algorithme (`FordFulkerson.js`) et les classes de données (`models/`). Toute la logique métier est ici — `main.js` ne fait qu'orchestrer.

### `src/frontend/graph/models/`
Les trois classes de données élémentaires du frontend : `Node` (nœud), `Link` (arête), `ContextMenu` (menu clic droit). Ces classes sont indépendantes de D3.js.

### `src/frontend/graphs/`
Fichiers JSON contenant les graphes prédéfinis. Chaque fichier décrit un réseau avec ses nœuds, ses arêtes et leurs capacités. Ces fichiers sont lus dynamiquement par `main.js` via `fetch()` au démarrage.

### `src/frontend/images/`
Les cinq icônes PNG utilisées pour représenter les types de nœuds sur le graphe et les gouttes d'eau animées. Ces images sont chargées par `Renderer.js`.

### `src/python/`
Contient tous les programmes Python du projet. On y trouve les deux algorithmes de flot maximal, deux interfaces utilisateur (Dash et Tkinter), un générateur de graphes aléatoires et un script de benchmark.

### `src/python/data/`
Les six fichiers `.txt` de graphes utilisés pour les benchmarks. Ces graphes ont été générés par `graph_generator.py` et ne sont jamais modifiés. Le nommage `graph_N_E_min_max.txt` encode les paramètres : N sommets, E arêtes, capacités entre min et max.

---

## 6. Fichiers — description détaillée

---

### Racine du projet

#### `.gitignore`
Liste les fichiers et dossiers à ne pas inclure dans le dépôt git. Exclut notamment les caches Python (`__pycache__/`), les configurations d'IDE (`.idea/`, `.vscode/`), les fichiers système macOS (`.DS_Store`) et le fichier `graph_data.txt` généré dynamiquement.

#### `README.md`
Présentation générale du projet destinée aux visiteurs du dépôt git.

#### `DOCUMENTATION.md`
Ce fichier. Documentation technique complète.

---

### `src/frontend/` — Interface web D3.js

#### `index.html`
**Point d'entrée de la démo.** C'est le seul fichier à ouvrir dans le navigateur. Il charge D3.js depuis un CDN, lie `style.css`, et importe `main.js` comme module ES6. Il définit l'intégralité du DOM statique : les boutons, les interrupteurs (toggle), les onglets de sélection de graphe, et le `<svg>` sur lequel D3 va dessiner.

Éléments HTML notables :
- `#compute-flow` — bouton pour (re)calculer le flux
- `#add-house` / `#add-node` — ajout de nœuds
- `#switch-flow` — toggle d'animation
- `#switch-render-unused` — afficher/masquer les éléments sans flux
- `#switch-render-source` — afficher/masquer le nœud source abstrait IN
- `#switch-render-pipe-label` — afficher/masquer les capacités sur les tuyaux
- `#calc-time` / `#max-flow` — zones d'affichage des résultats
- Les cinq boutons d'onglets (`switch-to-*`) — changement de graphe

#### `main.js`
**Contrôleur principal de l'application.** Contient la classe `GraphApp` qui orchestre toute l'application.

Classe `GraphApp` :
- **`constructor()`** — Charge les quatre graphes JSON via `fetch()`. `initEventListeners()` est appelé à l'intérieur du `.then()` de `optimized-small.json`, après la création du `Renderer`, pour éviter tout crash si l'utilisateur clique avant la fin du chargement.
- **`loadGraph(path)`** — Charge un fichier JSON et retourne un objet `Graph` via `Graph.fromJSON()`. Asynchrone.
- **`computeMaxFlow()`** — Instancie `FordFulkerson`, calcule le flux, met à jour les affichages `#calc-time` et `#max-flow`, puis redessine.
- **`switchFlow(value)`** — Active ou désactive l'animation des gouttes d'eau (interval de 500 ms sur `Renderer.animateLinkImage()`).
- **`setActiveTab(button)`** — Gère la classe CSS `active` sur les onglets et recalcule le flux.
- **`initEventListeners()`** — Branche tous les `addEventListener` : onglets, boutons, toggles.

#### `style.css`
Styles visuels de l'interface : mise en page du panneau de contrôle, style des nœuds et arêtes SVG (couleurs, épaisseurs), menu contextuel, toggles CSS, onglets.

---

#### `src/frontend/graph/Graph.js`
**Modèle central de données du graphe.** Contient la classe `Graph` et deux fonctions utilitaires.

Classe `Graph` :
- **Propriétés** : `source` (nœud IN), `sink` (nœud OUT), `nodes` (Set de Node), `links` (Set de Link).
- **`addHouse(x, y)`** — Crée un nœud de type maison (type 2) et lui ajoute automatiquement un lien abstrait depuis la source avec capacité 0.
- **`addIntersection(x, y)`** — Crée un nœud intersection (type 3) sans lien.
- **`addLink(link)`** — Ajoute un lien. Si la source est une maison, met à jour la capacité du lien abstrait correspondant.
- **`removeLink(link)`** — Supprime un lien. Met à jour le lien abstrait si nécessaire.
- **`removeNode(node)`** — Supprime un nœud et tous ses liens.
- **`updateCapacity(link, delta)`** — Modifie la capacité d'un lien par un delta (pas une valeur absolue).
- **`getConcreteLinks(usedLinksOnly)`** — Retourne les liens visibles (exclut les liens abstraits depuis IN).
- **`getLinks(usedLinksOnly)`** — Retourne tous les liens (y compris abstraits).
- **`getConcreteNodes(usedNodesOnly)`** — Retourne les nœuds visibles (exclut IN).
- **`getNodes(usedNodesOnly)`** — Retourne tous les nœuds.
- **`getAvailableDestinationIds(node)`** — Retourne les IDs des nœuds auxquels on peut encore relier un nœud donné (utilisé pour le menu "Lier à").
- **`toJSON()`** — Sérialise le graphe en JSON.
- **`static fromJSON(jsonData)`** — Désérialise un graphe depuis une chaîne JSON.

Fonctions utilitaires (non exportées) :
- **`getNextAvailableId(usedIds)`** — Génère le prochain identifiant alphabétique disponible (A, B, ..., Z, AA, AB...).
- **`generateName(index)`** — Convertit un index entier en nom alphabétique.

#### `src/frontend/graph/Renderer.js`
**Moteur de rendu D3.js.** Gère tout l'affichage SVG : grille, nœuds, arêtes, animations, drag-and-drop, menus contextuels.

Constantes de module :
- **`GRID_SIZE`** (25) — taille d'une cellule de grille, partagée par `setupGrid()` et `updateGrid()`.
- **`INNER_LINK_RATIO`** (0.8) — rapport largeur intérieure / largeur totale d'un tuyau.
- **`ARROW_SCALE_RATIO`** (0.3) — facteur d'échelle des flèches de direction.

Classe `Renderer` :
- **`constructor(graph)`** — Initialise le SVG, configure la grille de fond, le zoom/pan (départ à scale 0.5, translate 150/100), instancie `ContextMenu`.
- **`render()`** — Efface et redessine complètement : appelle `renderLinks()` puis `renderNodes()`.
- **`renderLinks()`** — Dessine les arêtes avec D3 data join. Chaque arête est un groupe SVG contenant : une ligne épaisse (tuyau), une ligne intérieure colorée, deux flèches de direction, et optionnellement un label `flux / capacité`. L'épaisseur est proportionnelle à la capacité (échelle logarithmique via `getLinkCoeff`).
- **`renderNodes()`** — Dessine les nœuds avec D3 data join. Chaque nœud est une image PNG + un label texte. Le drag-and-drop est configuré ici.
- **`animateLinkImage()`** — Anime une goutte d'eau (image `splash.png`) qui transite de la source vers la cible de chaque arête active, en 3 secondes, avec `d3.easeLinear`.
- **`handleLinkContextMenu(event, d)`** — Affiche un menu clic droit sur une arête avec : info du flux, champ de modification de capacité, bouton supprimer.
- **`handleNodeContextMenu(event, d)`** — Affiche un menu clic droit sur un nœud avec : sous-menu "Lier à" (liste des destinations disponibles), bouton supprimer. Pour source/puits, affiche une info statique.
- **`setupGrid(svg)`** / **`updateGrid(svg, zoomEvent)`** — Dessine et met à jour une grille de fond qui suit le zoom.
- **`getLinkCoeff(value)`** — `max(5 * log(capacity + 1), 10)` — épaisseur logarithmique.
- **`getArrowTranslation(d, index)`** — Calcule la position et l'angle des deux flèches sur une arête.
- **`getLinkLabelTranslation(d)`** — Centre le label sur l'arête ; corrige l'angle de 180° lorsque l'arête va de droite à gauche pour que le texte reste lisible.
- **`getDragBehavior()`** — Retourne le comportement D3 drag (start/drag/end).

#### `src/frontend/graph/FordFulkerson.js`
**Implémentation JavaScript de l'algorithme Ford-Fulkerson** (variante Edmonds-Karp, BFS). Opère directement sur les objets `Link` du graphe D3 en modifiant leur propriété `flow`.

Classe `FordFulkerson` :
- **`constructor(graph)`** — Prend un objet `Graph`.
- **`findMaxFlow()`** — Réinitialise tous les flux à 0, puis boucle : trouve un chemin augmentant via BFS, applique le flux minimal du chemin, accumule. Retourne le flux total.
- **`_findAugmentingPath()`** — BFS depuis `source` jusqu'à `sink`. Retourne le chemin ou `null`.
- **`_reconstructPath(parent)`** — Remonte la Map parent du puits vers la source pour construire le chemin.
- **`_getPathFlow(path)`** — Minimum des capacités résiduelles le long du chemin.
- **`_getResidualCapacity(from, to)`** — `capacity - flow` en sens direct, `flow` en sens inverse (graphe résiduel implicite).
- **`_addFlow(from, to, flowAmount)`** — Ajoute ou soustrait le flux sur le lien selon le sens.
- **`_getNeighbors(node)`** — Retourne tous les nœuds adjacents (dans les deux sens).

---

#### `src/frontend/graph/models/Node.js`
**Classe de données représentant un nœud.**

Classe `Node` :
- **Propriétés** : `id` (string, ex: "A", "H1", "IN"), `type` (entier), `x`, `y` (position).
- **Types** : `0` = IN (source abstraite), `1` = OUT (puits / station d'épuration), `2` = MAISON (consommateur), `3` = INTERSECTION (nœud intermédiaire).

#### `src/frontend/graph/models/Link.js`
**Classe de données représentant une arête.**

Classe `Link` :
- **Propriétés** : `source` (Node), `target` (Node), `capacity` (entier), `flow` (entier, initialisé à 0).
- `flow` est modifié directement par `FordFulkerson.js` lors du calcul.

#### `src/frontend/graph/models/ContextMenu.js`
**Menu contextuel réutilisable basé sur D3.** Importe D3.js directement (même CDN que les autres modules JS) pour ne pas dépendre d'une variable globale.

Classe `ContextMenu` :
- **`showMenu(event, menuOptions)`** — Crée ou met à jour un `<ul>` positionné à la souris avec la liste d'options fournie.
- **`buildMenuItems(selection, options)`** — Construction récursive des items. Supporte trois types d'options : texte simple (informatif), action au clic, sous-menu (`.subMenu`), et champ numérique inline (`type: 'input'` avec `min`, `max`, `onChange`).
- **`closeMenu()`** / **`hideMenu(e)`** — Supprime le menu du DOM. Se ferme automatiquement au clic extérieur ou au resize de la fenêtre.
- **`positionMenu(event, menu)`** — Positionne le menu en tenant compte des bords de l'écran (si le menu dépasse à droite ou en bas, il s'inverse).

---

#### `src/frontend/graphs/*.json`
Fichiers de données des graphes prédéfinis. Format :

```json
{
  "source": { "id": "IN", "type": 0, "x": 0, "y": 0 },
  "sink":   { "id": "OUT", "type": 1, "x": 1300, "y": 300 },
  "nodes":  [ { "id": "A", "type": 2, "x": 100, "y": 100 }, ... ],
  "links":  [ { "sourceId": "IN", "targetId": "A", "capacity": 15 }, ... ]
}
```

| Fichier | Contenu |
|---|---|
| `optimized-small.json` | Petit réseau simple, chargé par défaut au démarrage |
| `optimized-medium.json` | Réseau de taille intermédiaire |
| `city.json` | Grand réseau urbain (≈ 50 nœuds) avec thème eau/maisons |
| `fix-the-problem.json` | Graphe illustrant un cas de distribution problématique |

#### `src/frontend/images/*.png`
Icônes PNG 50×50 pixels utilisées pour représenter les types de nœuds.

| Image | Utilisée pour |
|---|---|
| `waterfall.png` | Nœud source IN (type 0) |
| `station.png` | Nœud puits OUT — station d'épuration (type 1) |
| `house.png` | Nœud maison — consommateur (type 2) |
| `plate.png` | Nœud intersection (type 3) |
| `splash.png` | Goutte d'eau animée sur les arêtes actives |

---

### `src/python/` — Backend Python

#### `src/python/requirements.txt`
Liste les dépendances Python externes nécessaires. À installer avec `pip install -r requirements.txt`.

| Dépendance | Usage |
|---|---|
| `dash==2.18.2` | Framework web pour `graph_creation.py` |
| `dash-cytoscape==1.0.2` | Composant de graphe interactif dans Dash |
| `dash-bootstrap-components==1.6.0` | Styles Bootstrap pour Dash |
| `matplotlib==3.9.2` | Rendu graphique dans `visualisation.py` |
| `networkx==3.4.2` | Structure de graphe et layout dans `visualisation.py` |

`tkinter` est inclus dans Python standard (pas dans ce fichier).

---

#### `src/python/ford_fulkerson.py`
**Implémentation Python de l'algorithme Ford-Fulkerson** (variante Edmonds-Karp, BFS). Utilise un dictionnaire d'adjacence comme graphe résiduel.

Classe `FordFulkerson` :
- **`__init__(V)`** — Initialise un graphe résiduel vide pour `V` sommets. `self.graph` est un dict de dicts : `graph[u][v]` = capacité résiduelle de u vers v.
- **`add_edge(u, v, capacity)`** — Ajoute une arête u→v de capacité donnée, et l'arête résiduelle inverse v→u à 0.
- **`bfs(source, sink, parent)`** — BFS pour trouver un chemin augmentant. Remplit le tableau `parent` et retourne `True` si le puits est atteint.
- **`get_max_flow(source, sink=1)`** — Boucle BFS → mise à jour du graphe résiduel jusqu'à saturation. Retourne le flux total.

#### `src/python/push_relabel.py`
**Implémentation Python de l'algorithme Push-and-Relabel.** Approche fondamentalement différente de Ford-Fulkerson : au lieu de chercher des chemins augmentants, cet algorithme maintient un préflot et résout les excès locaux sommet par sommet.

Classes :
- **`Edge`** : arête avec `flow`, `capacity`, `u` (source), `v` (cible).
- **`Vertex`** : sommet avec `h` (hauteur du label) et `e_flow` (excès de flux entrant non encore acheminé). Convention : le puits est toujours le sommet d'indice 1.
- **`PushRelabel`** :
  - **`__init__(V)`** — Initialise V sommets et une liste d'arêtes vide.
  - **`add_edge(u, v, capacity)`** — Ajoute l'arête directe et l'arête inverse (capacité 0).
  - **`preflow(s)`** — Initialise le préflot depuis la source : hauteur de s = V, sature toutes les arêtes sortant de s.
  - **`over_flow_vertex()`** — Cherche un sommet actif (excès > 0, différent de la source et du puits).
  - **`update_reverse_edge_flow(i, flow)`** — Met à jour ou crée l'arête résiduelle inverse de l'arête d'indice i.
  - **`push(u)`** — Tente d'envoyer de l'excès de u vers un voisin v plus bas. Retourne `True` si réussi.
  - **`relabel(u)`** — Augmente la hauteur de u au minimum des hauteurs voisines admissibles + 1.
  - **`get_max_flow(s, t)`** — Exécute preflow, puis alterne push/relabel jusqu'à ce qu'il n'y ait plus de sommet actif. Retourne l'excès au puits.

**Complexité théorique** : O(V² × E) dans le pire cas, contre O(V × E²) pour Edmonds-Karp.

#### `src/python/visualisation.py`
**Rendu graphique avec Matplotlib et NetworkX.**

Fonction `draw_graph(canvas, edges, flows=None, fixed_layout=None)` :
- Construit un `DiGraph` NetworkX à partir de la liste d'arêtes.
- Calcule ou réutilise un layout de positions (spring layout par défaut, source à gauche, puits à droite).
- Dessine nœuds (rouge = source, vert = puits, bleu clair = autres), arêtes grises.
- Affiche pour chaque arête le flux (en bleu) et la capacité (en rouge) au milieu de l'arête.
- Met à jour le canvas Tkinter/Matplotlib avec `canvas.draw()`.
- Retourne le layout utilisé pour qu'il soit réutilisé à l'appel suivant (positions fixes).

#### `src/python/graph_window.py`
**Interface de bureau principale (Tkinter).** Contient aussi la fonction `load_graph`.

Fonction `load_graph(filename)` :
- Lit un fichier `.txt` au format : première ligne = nombre de sommets, lignes suivantes = `u v capacité`.
- Retourne `(V, edges)`.

Classe `GraphApp` :
- **`__init__(root, V, edges)`** — Initialise la fenêtre avec le graphe fourni.
- **`setup_ui()`** — Crée le canvas Matplotlib intégré dans Tkinter, dessine le graphe initial, ajoute les boutons `button_load`, `button_pr`, `button_ff` ("Charger le graphe", "Push&Relabel", "Ford-Fulkerson").
- **`load_graph_from_file()`** — Recharge `graph_data.txt` et redessine (pour mettre à jour après une modification dans l'app Dash).
- **`run_push_relabel()`** — Instancie `PushRelabel`, calcule le flux, appelle `draw_graph` avec les flux résultants, affiche le résultat dans une fenêtre popup.
- **`run_ford_fulkerson()`** — Instancie `FordFulkerson`, calcule le flux, reconstruit les flux réels (capacité initiale − capacité résiduelle restante), affiche le résultat.
- **`show_result_window(title, message)`** — Ouvre une petite fenêtre Toplevel affichant la valeur du flux maximal.
- **`on_closing()`** — Ferme proprement Matplotlib et Tkinter à la fermeture de la fenêtre.

#### `src/python/graph_execution.py`
**Point d'entrée de l'application Tkinter.**

Fonction `load_graph(filename)` : même implémentation que dans `graph_window.py` (dupliquée pour éviter l'import circulaire).

Fonction `main()` :
- Charge `graph_data.txt` depuis le répertoire courant.
- Crée la fenêtre Tkinter et y instancie `GraphApp`.
- Lance la boucle d'événements `root.mainloop()`.

> À lancer depuis `src/python/` pour que les chemins relatifs (`graph_data.txt`) fonctionnent.

#### `src/python/graph_creation.py`
**Application web Dash pour créer un graphe à la souris.** Génère le fichier `graph_data.txt` consommé par `graph_execution.py`.

Composants principaux :
- **Canvas Cytoscape** (80% de l'écran) : zone de dessin du graphe. Nœud source S en bleu, puits T en rouge, nœuds intermédiaires en gris.
- **Panneau de contrôle** (20%) : boutons Nœud, Arête, Réinitialiser, Retour, Confirmer. Toggle mode clair/sombre.
- **`dcc.Store`** : stockage côté client de l'état (thème, compteur de nœuds, mapping nœud→ID numérique).

Callbacks Dash (fonctions réactives) :
- **`update_graph(...)`** — Gère tous les clics : ajout de nœud (ID alphabétique auto-incrémenté), ajout d'arête (avec validation d'existence), réinitialisation, retour (undo du dernier élément).
- **`generate_file(...)`** — Au clic "Confirmer" : sérialise les arêtes en `graph_data.txt` (format : N sommets, puis `u v capacité`), affiche un message temporaire de confirmation.
- **`toggle_theme(...)`** / **`update_graph_style(...)`** / **`update_control_panel_style(...)`** — Gestion du mode clair/sombre.
- **`toggle_edge_popup(...)`** — Affiche/masque le formulaire d'ajout d'arête.

#### `src/python/graph_generator.py`
**Génère des graphes aléatoires connexes** et les écrit dans des fichiers `.txt`. Utilisé pour créer les fichiers de benchmark dans `data/`.

Fonction `generate_connected_graph(num_nodes, num_edges, min_capacity, max_capacity)` :
- Garantit la connexité via un arbre couvrant aléatoire (boucle de i=1 à N, chaque nœud i est relié à un nœud aléatoire précédent).
- Complète avec des arêtes aléatoires jusqu'à atteindre le nombre cible.
- Ne crée pas le fichier si celui-ci existe déjà.
- Nomme le fichier : `graph_{N}_{E}_{min}_{max}.txt`.

Le bas du fichier appelle la fonction (graphe creux 500 nœuds / 700 arêtes) sous la garde `if __name__ == "__main__":`, ce qui empêche l'exécution automatique lors d'un import du module.

#### `src/python/report.py`
**Script de benchmark comparant Ford-Fulkerson et Push-and-Relabel** sur les 6 graphes de grande taille.

Fonction `run_algo(path)` :
- Charge un graphe depuis `data/`.
- Instancie et exécute les deux algorithmes en mesurant le temps d'exécution (en millisecondes).
- Affiche dans le terminal : flux maximal et temps pour chaque algorithme.

La boucle finale exécute `run_algo` sur les 6 fichiers de `data/` et affiche les résultats dans l'ordre croissant de taille.

---

#### `src/python/data/*.txt`
Fichiers de graphes de grande taille pour les benchmarks. Générés par `graph_generator.py`, jamais modifiés à la main.

Format de chaque fichier :
```
N            ← nombre de sommets (entier)
u v cap      ← arête de u vers v, capacité cap
u v cap
...
```

Les sommets sont numérotés de 0 à N-1. Le sommet 0 est toujours la source, le sommet 1 est toujours le puits.

| Fichier | Sommets | Arêtes | Type |
|---|---|---|---|
| `graph_500_700_1_100.txt` | 500 | 700 | Creux |
| `graph_500_1000_1_100.txt` | 500 | 1000 | Dense |
| `graph_1000_1500_1_100.txt` | 1000 | 1500 | Creux |
| `graph_1000_4000_1_100.txt` | 1000 | 4000 | Dense |
| `graph_5000_6000_1_100.txt` | 5000 | 6000 | Creux |
| `graph_5000_10000_1_100.txt` | 5000 | 10000 | Dense |

---

## 7. Format des données

### Graphes JSON (frontend)
Utilisés par `Graph.fromJSON()` et `Graph.toJSON()`.
```json
{
  "source": { "id": "IN",  "type": 0, "x": 0,    "y": 300 },
  "sink":   { "id": "OUT", "type": 1, "x": 1300, "y": 300 },
  "nodes": [
    { "id": "A", "type": 2, "x": 100, "y": 100 }
  ],
  "links": [
    { "sourceId": "IN", "targetId": "A", "capacity": 15 }
  ]
}
```

### Graphes TXT (backend Python)
Utilisés par `load_graph()`.
```
6
0 2 10
0 3 8
2 4 5
3 4 7
4 1 12
```
Première ligne : nombre de sommets. Lignes suivantes : `source destination capacité`.

### Fichier dynamique `graph_data.txt`
Généré par `graph_creation.py` lors du clic "Confirmer". Lu par `graph_execution.py` au démarrage. Même format que les fichiers TXT de benchmark. Non versionné (exclu par `.gitignore`).

---

## 8. Dépendances

### Frontend JavaScript
Aucune installation requise. D3.js est chargé directement depuis un CDN dans `index.html` :
```html
<script src="https://d3js.org/d3.v7.js"></script>
```
Les imports ES6 dans les fichiers `.js` utilisent aussi le CDN :
```javascript
import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
```

### Backend Python
```bash
pip install -r src/python/requirements.txt
```

| Package | Version | Pourquoi |
|---|---|---|
| `dash` | 2.18.2 | Framework pour `graph_creation.py` |
| `dash-cytoscape` | 1.0.2 | Composant graphe dans l'app Dash |
| `dash-bootstrap-components` | 1.6.0 | Styles Bootstrap dans l'app Dash |
| `matplotlib` | 3.9.2 | Rendu graphique Tkinter |
| `networkx` | 3.4.2 | Layout des graphes dans Matplotlib |
| `tkinter` | — | Interface de bureau (inclus dans Python) |
