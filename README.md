# Flux Maximum — Distribution d'eau en réseau urbain

Visualisation interactive et comparaison d'algorithmes de flot maximal (Ford-Fulkerson et Push-and-Relabel) appliqués à un problème de distribution d'eau en ville. Le projet permet de dessiner un réseau, d'en calculer le flux maximal, et d'en animer le résultat en temps réel.

Présenté au grand public lors du **Printemps des Sciences ULB — avril 2025**.

---

## Contexte académique

Projet de groupe réalisé dans le cadre du cours **INFO-F308** à l'**Université libre de Bruxelles (ULB)**, année académique 2024–2025.  
Présenté au **Printemps des Sciences ULB en avril 2025** sous forme de stand interactif ouvert à tous les publics.

## Membres de l'équipe

- Touimer Amin
- Aknaf Imran
- Ziane Yasser
- Deliallisi Klejdi
- Hainaut Maxime
- El Yahyaoui Bilal

## Ma contribution

J'ai principalement travaillé sur le back-end Python :

- **Algorithmes** (`ford_fulkerson.py`, `push_relabel.py`) : implémentation complète des deux algorithmes de flot maximal — Ford-Fulkerson via BFS (variante Edmonds-Karp) avec graphe résiduel en dictionnaire d'adjacence, et Push-and-Relabel avec gestion explicite des hauteurs, excès de flux et arêtes inverses.
- **Génération de graphes** (`graph_generator.py`) : générateur de graphes orientés connexes aléatoires garantissant la connexité via un arbre couvrant, avec export au format TXT utilisé par les algorithmes Python.
- **Benchmarks** (`report.py`) : script de comparaison des deux algorithmes sur six graphes de taille croissante (500 à 5 000 sommets), avec mesure des temps d'exécution en millisecondes.

Ma contribution front-end s'est limitée à la définition de quelques graphes de démonstration au format JSON (`src/frontend/graphs/`).

---

## Fonctionnalités

- **Démo interactive** : dessin d'un réseau eau/ville, calcul du flux maximum, animation des tuyaux actifs, zoom/pan, menus contextuels
- **Comparaison algorithmique** : Ford-Fulkerson (BFS) vs Push-and-Relabel, avec affichage des temps d'exécution
- **Création de graphe** : interface web Dash/Cytoscape pour dessiner un graphe et l'exporter
- **Visualisation Tkinter** : rendu NetworkX/Matplotlib avec affichage flux/capacité par arête
- **Benchmarks** : comparaison sur des graphes de 500 à 5 000 sommets

---

## Stack technique

| Composant | Technologies |
|---|---|
| Algorithmes | Python 3.13 |
| Visualisation Python | Tkinter, Matplotlib, NetworkX |
| Interface de création | Dash, Dash-Cytoscape, Dash-Bootstrap-Components |
| Démo interactive (Printemps des Sciences) | JavaScript (ES Modules), D3.js v7 |
| Format de données | JSON (graphes D3), TXT (graphes Python) |

---

## Lancer le projet en local

### Prérequis

- Python 3.10+
- Un navigateur moderne (Chrome, Firefox, Edge)

### 1. Cloner le repo

​```bash
git clone https://github.com/bilal-elyahyaoui/max-flow-algorithm.git
cd max-flow-algorithm
​```

### 2. Installer les dépendances Python

​```bash
pip install -r src/python/requirements.txt
​```

### 3a. Démo interactive frontend (Printemps des Sciences)

​```bash
cd src/frontend
python3 -m http.server 8080
​```

Ouvrir [http://localhost:8080](http://localhost:8080).

### 3b. Visualisation Tkinter

​```bash
cd src/python
python3 graph_execution.py
​```

### 3c. Créer un graphe avec Dash

​```bash
cd src/python
python3 graph_creation.py
​```

Ouvrir [http://localhost:8050](http://localhost:8050), dessiner le graphe, cliquer **Confirmer**, puis lancer `graph_execution.py`.

---
