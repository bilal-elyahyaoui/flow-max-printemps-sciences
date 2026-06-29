class Edge:
    def __init__(self, flow, capacity, u, v):
        self.flow = flow
        self.capacity = capacity
        self.u = u
        self.v = v

class Vertex:
    """Sommet utilisé par l'algorithme Push-and-Relabel."""
    def __init__(self, h, e_flow):
        self.h = h          # hauteur du sommet (label de hauteur)
        self.e_flow = e_flow  # excès de flux entrant non encore acheminé

class PushRelabel:
    """
    Implémentation de l'algorithme Push-and-Relabel pour le calcul du flot maximal.
    
    Complexité : O(V² * E) dans le pire cas.
    
    Args:
        V (int): Nombre de sommets dans le graphe.
    """

    def __init__(self, V):
        self.V = V
        self.edge = []
        self.ver = [Vertex(0, 0) for _ in range(V)]

    def add_edge(self, u, v, capacity):
        self.edge.append(Edge(0, capacity, u, v))
        self.edge.append(Edge(0, 0, v, u))  # Ajouter l'arête inverse

    def preflow(self, s):
        """Initialise le préflot depuis la source s : sature toutes les arêtes sortantes et fixe la hauteur à V."""
        self.ver[s].h = self.V
        for edge in self.edge:
            if edge.u == s:
                edge.flow = edge.capacity
                self.ver[edge.v].e_flow += edge.flow
                self.edge.append(Edge(-edge.flow, 0, edge.v, s))

    def over_flow_vertex(self):
        """Retourne l'indice d'un sommet actif (excès > 0) autre que la source et le puits, ou -1 s'il n'en existe pas."""
        for i in range(1, self.V):
            if self.ver[i].e_flow > 0 and i != 1:  # i != 1 exclut le puits (convention : le puits est toujours le sommet 1)
                return i
        return -1

    def update_reverse_edge_flow(self, i, flow):
        """Met à jour (ou crée) l'arête résiduelle inverse de l'arête d'indice i après un push de `flow` unités."""
        u, v = self.edge[i].v, self.edge[i].u
        for edge in self.edge:
            if edge.u == u and edge.v == v:
                edge.flow -= flow
                return
        self.edge.append(Edge(0, flow, u, v))

    def push(self, u):
        """Tente d'envoyer l'excès du sommet u vers un voisin plus bas. Retourne True si un push a été effectué."""
        for i in range(len(self.edge)):
            if self.edge[i].u == u and self.edge[i].flow < self.edge[i].capacity:
                if self.ver[u].h > self.ver[self.edge[i].v].h:
                    flow = min(self.edge[i].capacity - self.edge[i].flow, self.ver[u].e_flow)
                    self.ver[u].e_flow -= flow
                    self.ver[self.edge[i].v].e_flow += flow
                    self.edge[i].flow += flow
                    self.update_reverse_edge_flow(i, flow)
                    return True
        return False

    def relabel(self, u):
        """Augmente la hauteur du sommet u bloqué au minimum des hauteurs de ses voisins admissibles + 1."""
        mh = float('inf')
        for edge in self.edge:
            if edge.u == u and edge.flow < edge.capacity:
                mh = min(mh, self.ver[edge.v].h)
        if mh != float('inf'):
            self.ver[u].h = mh + 1

    def get_max_flow(self, s, t):
        """
        Calcule le flot maximal entre la source s et le puits t.

        Args:
        s (int): Indice du sommet source.
        t (int): Indice du sommet puits.
    
        Returns:
        int: Valeur du flot maximal.
        """
        self.preflow(s)
        while (u := self.over_flow_vertex()) != -1:
            if not self.push(u):
                self.relabel(u)
        return self.ver[t].e_flow