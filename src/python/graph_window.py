import tkinter as tk
from tkinter import messagebox
import matplotlib.pyplot as plt
from matplotlib.backends.backend_tkagg import FigureCanvasTkAgg
from visualisation import draw_graph

def load_graph(filename):
    """Charge un graphe depuis un fichier texte. Première ligne : nombre de sommets. Suivantes : u v capacité."""
    with open(filename, "r") as f:
        lines = f.readlines()
        V = int(lines[0].strip())
        edges = [list(map(int, line.strip().split())) for line in lines[1:]]
    return V, edges

class GraphApp:
    def __init__(self, root, V, edges):
        self.root = root
        self.V = V
        self.edges = edges
        self.fixed_layout = None

        self.setup_ui()

    def setup_ui(self):
        self.root.title("Algorithmes de Flot Maximal")
        self.root.geometry("2080x1720")

        frame = tk.Frame(self.root)
        frame.pack()

        self.fig, _ = plt.subplots(figsize=(17, 9))
        self.canvas = FigureCanvasTkAgg(self.fig, master=frame)
        self.canvas.get_tk_widget().pack()

        self.fixed_layout = draw_graph(self.canvas, self.edges)

        button_load = tk.Button(self.root, text="Charger le graphe", command=self.load_graph_from_file)
        button_load.pack()


        button_pr = tk.Button(self.root, text="Calculer le flot maximal avec Push&Relabel", command=self.run_push_relabel)
        button_pr.pack()

        button_ff = tk.Button(self.root, text="Calculer le flot maximal avec Ford-Fulkerson", command=self.run_ford_fulkerson)
        button_ff.pack()

        self.root.protocol("WM_DELETE_WINDOW", self.on_closing)

    def load_graph_from_file(self):
        try:
            self.V, self.edges = load_graph("graph_data.txt")
            self.fixed_layout = draw_graph(self.canvas, self.edges)
            messagebox.showinfo("Succès", "Graphe chargé avec succès")
        except Exception as e:
            # Ce n'est pas censé arriver mais si jamais il y a une erreur, on affiche un message d'erreur.
            messagebox.showerror("Erreur", f"Impossible de charger le graphe : {e}")


    def on_closing(self):
        plt.close('all')  # Fermer toutes les figures Matplotlib
        self.root.destroy()  # Détruire la fenêtre Tkinter
    
    def show_result_window(self, title, message):
        result_window = tk.Toplevel(self.root)
        result_window.title(title)
        result_window.geometry("400x200")  # Ajuste la taille ici

        label = tk.Label(result_window, text=message, font=("Arial", 24), wraplength=380)
        label.pack(pady=20)

        button_close = tk.Button(result_window, text="Fermer", command=result_window.destroy)
        button_close.pack(pady=10)
        
    def run_push_relabel(self):
        from push_relabel import PushRelabel
        graph = PushRelabel(self.V)
        for u, v, cap in self.edges:
            graph.add_edge(u, v, cap)
        max_flow = graph.get_max_flow(0, 1)

        flows = {(edge.u, edge.v): edge.flow for edge in graph.edge if edge.flow > 0}
        
        self.show_result_window("Résultat", f"Flot maximal (Push-Relabel) : {max_flow}")
        
        draw_graph(self.canvas, self.edges, flows, self.fixed_layout)

    def run_ford_fulkerson(self):
        from ford_fulkerson import FordFulkerson
        graph = FordFulkerson(self.V)

        capacities = {}
        for u, v, cap in self.edges:
            graph.add_edge(u, v, cap)
            capacities[(u, v)] = cap

        max_flow = graph.get_max_flow(0, 1)

        flows = {}
        for (u, v), cap in capacities.items():
            used_flow = cap - graph.graph[u][v]
            if used_flow > 0:
                flows[(u, v)] = used_flow

        self.show_result_window("Résultat", f"Flot maximal (Ford-Fulkerson) : {max_flow}")

        draw_graph(self.canvas, self.edges, flows, self.fixed_layout)