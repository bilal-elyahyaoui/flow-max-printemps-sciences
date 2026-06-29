import os
import random

def generate_connected_graph(num_nodes=500, num_edges=1000, min_capacity=1, max_capacity=100):
    """
    Génère un graphe orienté connexe aléatoire et l'écrit dans un fichier texte.
    
    La connexité est garantie par un arbre couvrant aléatoire, complété
    par des arêtes supplémentaires jusqu'à atteindre num_edges.
    Si le fichier existe déjà, il n'est pas recréé.
    
    Args:
        num_nodes (int): Nombre de sommets.
        num_edges (int): Nombre total d'arêtes cibles.
        min_capacity (int): Capacité minimale des arêtes.
        max_capacity (int): Capacité maximale des arêtes.
    """
    filename = f"graph_{num_nodes}_{num_edges}_{min_capacity}_{max_capacity}.txt"
    filepath = os.path.join(".", filename)

    # Si le fichier existe déjà, on ne fait rien
    if os.path.exists(filepath):
        print(f"Fichier déjà présent : {filepath}")
        return

    edges = set()

    # Connexité minimale via un arbre couvrant
    for i in range(1, num_nodes):
        from_node = random.randint(0, i - 1)
        to_node = i
        if random.random() < 0.5:
            from_node, to_node = to_node, from_node
        capacity = random.randint(min_capacity, max_capacity)
        edges.add((from_node, to_node, capacity))

    # Arêtes supplémentaires
    while len(edges) < num_edges:
        from_node = random.randint(0, num_nodes - 1)
        to_node = random.randint(0, num_nodes - 1)
        if from_node != to_node:
            capacity = random.randint(min_capacity, max_capacity)
            edges.add((from_node, to_node, capacity))

    # Écriture dans le fichier
    with open(filepath, "w") as f:
        f.write(f"{num_nodes}\n")
        for from_node, to_node, capacity in edges:
            f.write(f"{from_node} {to_node} {capacity}\n")

    print(f"Fichier généré : {filepath}")

if __name__ == "__main__":
    generate_connected_graph(num_nodes=500, num_edges=700, min_capacity=1, max_capacity=100)

