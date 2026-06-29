class FordFulkerson:
    def __init__(self, V):
        self.V = V
        self.graph = {i: {} for i in range(V)}  # Liste d'adjacence avec capacités résiduelles

    def add_edge(self, u, v, capacity):
        """Ajoute une arête avec sa capacité."""
        self.graph[u][v] = capacity
        self.graph[v][u] = 0  # Arête résiduelle initialement à 0

    def bfs(self, source, sink, parent):
        """Effectue un BFS pour trouver un chemin d'augmentation."""
        visited = [False] * self.V
        queue = [source]
        visited[source] = True

        while queue:
            u = queue.pop(0)

            for v, capacity in self.graph[u].items():
                if not visited[v] and capacity > 0:
                    queue.append(v)
                    visited[v] = True
                    parent[v] = u
                    if v == sink:
                        return True  # Chemin trouvé
        
        return False  # Aucun chemin trouvé

    def get_max_flow(self, source, sink=1):
        """Calcule le flot maximal entre source et puits."""
        parent = [-1] * self.V
        max_flow = 0

        while self.bfs(source, sink, parent):
            # Trouver la capacité minimale sur le chemin trouvé
            path_flow = float('Inf')
            v = sink
            while v != source:
                u = parent[v]
                path_flow = min(path_flow, self.graph[u][v])
                v = parent[v]

            # Augmenter le flot et mettre à jour les capacités résiduelles
            v = sink
            while v != source:
                u = parent[v]
                self.graph[u][v] -= path_flow
                self.graph[v][u] += path_flow
                v = parent[v]

            max_flow += path_flow

        return max_flow