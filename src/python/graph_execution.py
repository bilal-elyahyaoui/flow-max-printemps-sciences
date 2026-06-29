import tkinter as tk
from graph_window import GraphApp

FILE_PATH = 'graph_data.txt'

def load_graph(filename):
    """Charge un graphe depuis un fichier texte. Première ligne : nombre de sommets. Suivantes : u v capacité."""
    with open(filename, "r") as f:
        lines = f.readlines()
        V = int(lines[0].strip())
        edges = [list(map(int, line.strip().split())) for line in lines[1:]]
    return V, edges

def main():
    V, edges = load_graph(FILE_PATH)
    root = tk.Tk()
    GraphApp(root, V, edges)
    root.mainloop()


if __name__ == "__main__":
    main()
