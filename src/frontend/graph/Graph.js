import {Link} from "./models/Link.js";
import {Node} from "./models/Node.js";

class Graph {
    constructor(source, sink) {
        this.source = source;
        this.sink = sink;
        this.links = new Set();
        this.nodes = new Set([source, sink]);
    }

    removeNode(node) {
        this._removeNode(node);
        this._removeAllLinksForNode(node)
    }

    addLink(link) {
        this._addLink(link);
        const sourceNode = link.source;
        if (sourceNode.type === 2) { // type 2 = MAISON, reliée à la source via un lien abstrait
            this._getAbstractLink(sourceNode).capacity += link.capacity;
        }
    }

    removeLink(link) {
        this._removeLink(link);
        const sourceNode = link.source;
        if (sourceNode.type === 2) { // type 2 = MAISON, reliée à la source via un lien abstrait
            this._getAbstractLink(sourceNode).capacity -= link.capacity;
        }
    }

    /**
     * Ajoute une maison (nœud consommateur) au graphe et la relie à la source avec capacité 0.
     * @param {number} x - Position X initiale.
     * @param {number} y - Position Y initiale.
     * @returns {Node} Le nœud créé.
     */
    addHouse(x = 10, y = 10) {
        const newNode = this._addNewNode(2, x, y);
        this._addLink(new Link(this.source, newNode, 0));
        return newNode;
    }

    addIntersection(x = 10, y = 10) {
        return this._addNewNode(3, x, y);
    }

    // LINKS

    getConcreteLinks(usedLinksOnly) {
        return [...this.links].filter(link =>
            link.source !== this.source && (!usedLinksOnly || link.flow !== 0)
        );
    }

    getLinks(usedLinksOnly) {
        return [...this.links].filter(link =>
            !usedLinksOnly || link.flow !== 0
        );
    }

    updateCapacity(link, delta) {
        if (link.source.type === 2) { // type 2 = MAISON, reliée à la source via un lien abstrait
            this._getAbstractLink(link.source).capacity += delta;
        }
        link.capacity += delta;
    }

    _addLink(link) {
        return this.links.add(link);
    }

    _removeLink(link) {
        this.links.delete(link)
    }

    _removeAllLinksForNode(node) {
        this.links = new Set([...this.links].filter(link =>
            link.source !== node && link.target !== node
        ));
    }

    getAvailableDestinationIds(node) {
        if (node === this.source || node === this.sink) {
            return []
        } else {
            return this._findUnlinkedIntersections(node);
        }
    }

    _findUnlinkedIntersections(node) {
        return [...this.nodes].filter(otherNode => {
            if (otherNode === node) {
                return false;
            }
            // type 2 (MAISON) exclu : les maisons ne peuvent être destination d'un lien direct,
            // elles sont reliées uniquement à la source via le lien abstrait
            return (otherNode.type === 1 || otherNode.type === 3) &&
                ![...this.links].some(link =>
                    (link.source === node && link.target === otherNode) ||
                    (link.source === otherNode && link.target === node)
                )
        }).map(node => node.id).sort((a,b) => a.length - b.length || a.localeCompare(b))
    }

    _getLink(source, target) {
        return [...this.links].find(link => link.source === source && link.target === target);
    }

    _getAbstractLink(house) {
        return this._getLink(this.source, house);
    }

    // NODES

    getConcreteNodes(usedNodesOnly) {
        if (usedNodesOnly) {
            return [...this.nodes].filter(node => node !== this.source)
                .filter(node => [...this.links].some(link => (link.source === node && link.flow > 0) ||
                    (link.target === node && link.flow > 0)));
        } else {
            return [...this.nodes].filter(node => node !== this.source);
        }
    }

    getNodes(usedNodesOnly) {
        if (usedNodesOnly) {
            return [...this.nodes].filter(node => [...this.links].some(link => (link.source === node  && link.flow > 0) ||
                (link.target === node  && link.flow > 0)))
        } else {
            return [...this.nodes]
        }
    }

    _removeNode(node) {
        this.nodes = new Set([...this.nodes].filter(iNode => iNode !== node));
    }

    getNodeWithId(id) {
        return [...this.nodes].find(node => node.id === id);
    }

    _getAttributedIds() {
        return new Set([...this.nodes].map(node => node.id));
    }

    _addNewNode(type, x, y) {
        const newId = getNextAvailableId(this._getAttributedIds());
        const newNode = new Node(newId, type, x, y);
        this.nodes.add(newNode)
        return newNode;
    }

    toJSON() {
        return JSON.stringify({
            source: this.source,
            sink: this.sink,
            links: [...this.links].map(({source, target, capacity}) => ({
                capacity: capacity,
                sourceId: source.id,
                targetId: target.id
            })),
            nodes: [...this.nodes.difference(new Set([this.source, this.sink]))],
        }, null, 2);
    }

    static fromJSON(jsonData) {
        const data = JSON.parse(jsonData);

        const source = new Node(data.source.id, data.source.type, data.source.x, data.source.y);
        const sink = new Node(data.sink.id, data.sink.type, data.sink.x, data.sink.y);
        const graph = new Graph(source, sink);

        data.nodes.forEach(nodeData => {
            if (nodeData.id !== source.id && nodeData.id !== sink.id) {
                const node = new Node(nodeData.id, nodeData.type, nodeData.x, nodeData.y);
                graph.nodes.add(node);
            }
        });

        data.links.forEach(linkData => {
            const sourceNode = [...graph.nodes].find(n => n.id === linkData.sourceId);
            const targetNode = [...graph.nodes].find(n => n.id === linkData.targetId);
            if (sourceNode && targetNode) {
                const link = new Link(sourceNode, targetNode, linkData.capacity);
                graph.links.add(link);
            }
        });

        return graph;
    }

}

// Parcourt les identifiants base-26 (A, B, …, Z, AA, AB…) et retourne le premier non utilisé
function getNextAvailableId(usedIds) {
    let index = 0;
    while (true) {
        let id = generateName(index);
        if (!usedIds.has(id)) return id;
        index++;
    }
}

// Encode un entier en base-26 alphabétique (0→A, 25→Z, 26→AA, …)
function generateName(index) {
    let id = "";
    while (true) {
        id = String.fromCharCode(65 + (index % 26)) + id;
        index = Math.floor(index / 26) - 1;
        if (index < 0) break;
    }
    return id;
}

export {Graph};