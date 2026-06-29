class FordFulkerson {

    constructor(graph) {
        this.graph = graph;
    }

    /**
     * Find maximum flow between source and sink using Ford-Fulkerson.
     * @returns {number} - The maximum flow.
     */
    findMaxFlow() {
        this.graph.links.forEach(link => link.flow = 0)

        let maxFlow = 0;
        let path;

        // Find augmenting paths using BFS
        while ((path = this._findAugmentingPath()) !== null) {
            const pathFlow = this._getPathFlow(path);

            // Apply the flow along the path
            for (let i = 0; i < path.length - 1; i++) {
                const from = path[i];
                const to = path[i + 1];
                this._addFlow(from, to, pathFlow);
            }

            maxFlow += pathFlow;
        }

        return maxFlow;
    }

    /**
     * Find an augmenting path using BFS.
     * @returns {string[] | null} - Array representing the path, or null if no path exists.
     */
    _findAugmentingPath() {
        const queue = [this.graph.source];
        const parent = new Map();
        parent.set(this.graph.source, null); // source has no parent

        while (queue.length > 0) {
            const current = queue.shift();

            for (const neighbor of this._getNeighbors(current)) {
                if (!parent.has(neighbor) && this._getResidualCapacity(current, neighbor) > 0) {
                    parent.set(neighbor, current);
                    if (neighbor === this.graph.sink) {
                        return this._reconstructPath(parent);
                    }
                    queue.push(neighbor);
                }
            }
        }

        return null;
    }

    /**
     * Reconstructs the path from the BFS parent map.
     */
    _reconstructPath(parent) {
        const path = [];
        let step = this.graph.sink;
        while (step !== null) {
            path.unshift(step);
            step = parent.get(step);
        }
        return path;
    }

    /**
     * Get the minimum residual capacity along a path.
     */
    _getPathFlow(path) {
        let flow = Infinity;
        for (let i = 0; i < path.length - 1; i++) {
            const from = path[i];
            const to = path[i + 1];
            const capacity = this._getResidualCapacity(from, to);
            flow = Math.min(flow, capacity);
        }
        return flow;
    }

    /**
     * Get all neighboring nodes.
     */
    _getNeighbors(node) {
        const neighbors = new Set();
        for (const link of this.graph.links) {
            if (link.source === node) {
                neighbors.add(link.target);
            } else if (link.target === node) {
                neighbors.add(link.source);
            }
        }
        return [...neighbors];
    }

    /**
     * Get the residual capacity between two nodes.
     * This is the capacity minus the current flow.
     */
    _getResidualCapacity(from, to) {
        const link = this.graph._getLink(from, to);
        if (link) {
            if (link.source === from) {
                return link.capacity - link.flow;
            } else {
                return link.flow;
            }
        }
        return 0;
    }

    /**
     * Add flow along an edge, handling forward and backward flow.
     */
    _addFlow(from, to, flowAmount) {
        const link = this.graph._getLink(from, to);
        if (link) {
            if (link.source === from) {
                link.flow += flowAmount;
            } else {
                link.flow -= flowAmount;
            }
        }
    }
}

export { FordFulkerson };
