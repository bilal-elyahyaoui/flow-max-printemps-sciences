import matplotlib.pyplot as plt
import networkx as nx

def draw_graph(canvas, edges, flows=None, fixed_layout=None):
    """
    Dessine le graphe de flot sur un canvas Matplotlib/Tkinter.
    
    Args:
        canvas: Canvas FigureCanvasTkAgg de Tkinter.
        edges (list): Liste de tuples (u, v, capacité).
        flows (dict, optional): Dictionnaire {(u, v): flux} pour colorier les arêtes actives.
        fixed_layout (dict, optional): Positions fixes des nœuds (réutilisé entre appels).
    
    Returns:
        dict: Le layout utilisé, à passer en fixed_layout lors du prochain appel.
    """
    G = nx.DiGraph()
    for u, v, cap in edges:
        flow = flows.get((u, v), 0) if flows else 0
        G.add_edge(u, v, capacity=cap, flow=flow)

    if fixed_layout is None:
        fixed_layout = nx.spring_layout(G)  # Layout par défaut
        fixed_layout[0] = [-1, 0]  # Source à gauche
        fixed_layout[1] = [1, 0]   # Puit à droite

    pos = fixed_layout

    plt.clf()  # Nettoyer la figure précédente

    # Définition des couleurs des sommets
    node_colors = []
    for node in G.nodes():
        if node == 0:
            node_colors.append('red')  # Source
        elif node == 1:
            node_colors.append('green')  # Puit
        else:
            node_colors.append('lightblue')  # Autres sommets

    # Dessiner les nœuds et les arêtes
    nx.draw(G, pos, with_labels=True, node_color=node_colors, edge_color='gray', node_size=2000)

    # Dessiner les étiquettes des arêtes (flot/capacité)
    for (u, v) in G.edges():
        x, y = [(pos[u][i] + pos[v][i]) / 2 for i in range(2)]
        flow = G[u][v]['flow']
        capacity = G[u][v]['capacity']

        # Flot en bleu et capacité en rouge
        plt.text(x, y, f"{flow}/", color="blue", fontsize=20, verticalalignment='center', horizontalalignment='right')
        plt.text(x, y, f"{capacity}", color="red", fontsize=20, verticalalignment='center', horizontalalignment='left')

    # Ajouter la légende (remplaçant Tkinter)
    plt.scatter([], [], color='red', label="Source (Sommet 0)")
    plt.scatter([], [], color='green', label="Puits (Sommet 1)")
    plt.scatter([], [], color='lightblue', label="Autres Sommets")
    plt.text(0.05, 0.95, "Valeur de flot en bleu\nValeur de capacité en rouge", fontsize=14, color="black", 
             transform=plt.gca().transAxes, bbox=dict(facecolor='white', edgecolor='black', boxstyle='round,pad=0.3'))
    plt.text(0.05, 0.90, "Les valeurs sont placées au milieu des arêtes", fontsize=14, color="black", 
         transform=plt.gca().transAxes, bbox=dict(facecolor='white', edgecolor='black', boxstyle='round,pad=0.3'))
    
    plt.legend(loc="upper right", fontsize=12, frameon=True, edgecolor="black")  # Légende avec bordure

    canvas.draw()  # Mise à jour du canvas Tkinter avec le graphe

    return fixed_layout  # Retourner le layout fixe pour réutilisation
