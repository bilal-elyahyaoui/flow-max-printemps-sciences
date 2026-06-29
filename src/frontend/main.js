import { Graph } from "./graph/Graph.js";
import { Renderer } from "./graph/Renderer.js";
import { FordFulkerson } from "./graph/FordFulkerson.js";
import { Node } from "./graph/models/Node.js";

class GraphApp {
    constructor() {
        this.empty = new Graph(new Node("IN", 0, 250, 50), new Node("OUT", 1, 250, 250));
        this.isAnimatingFlow = false;
        this.flowInterval = null;
        this.loadGraph("graphs/city.json").then(graph => {
            this.city = graph;
        });
        this.loadGraph("graphs/fix-the-problem.json").then(graph => {
            this.problemGraph = graph;
        });
        this.loadGraph("graphs/optimized-small.json").then(graph => {
            this.optimizedSmall = graph;
            this.renderer = new Renderer(graph);
            this.renderer.render();
            this.computeMaxFlow();
            this.initEventListeners();
        });
        this.loadGraph("graphs/optimized-medium.json").then(graph => {
            this.optimizedMedium = graph;
        });
    }

    async loadGraph(path) {
        try {
            const response = await fetch(path);
            const jsonData = await response.text();
            return Graph.fromJSON(jsonData);
        } catch (error) {
            console.error("Error loading graph:", error);
            throw error;
        }
    }

    computeMaxFlow() {
        const startTime = performance.now();
        const fordFulkerson = new FordFulkerson(this.renderer.graph);
        const maxFlow = fordFulkerson.findMaxFlow();
        const endTime = performance.now();

        document.getElementById("calc-time").textContent = `Temps de calcul : ${(endTime - startTime).toFixed(2)} ms`;
        document.getElementById("max-flow").textContent = `Flux Maximum : ${maxFlow}`;

        this.renderer.render()
    }

    switchFlow(value) {
        if (value) {
            this.computeMaxFlow();
            this.isAnimatingFlow = true;
            this.flowInterval = setInterval(() => {
                if (this.isAnimatingFlow) {
                    this.renderer.animateLinkImage();
                } else {
                    clearInterval(this.flowInterval);
                }
            }, 500);
        } else {
            this.isAnimatingFlow = false;
            clearInterval(this.flowInterval);
        }
    }

    // Function to manage the active tab class
    setActiveTab(newActiveButton) {
        const buttons = document.querySelectorAll(".tab-button");
        buttons.forEach(button => {
            button.classList.remove("active"); // Remove active class from all buttons
        });
        newActiveButton.classList.add("active"); // Add active class to the clicked button
        this.computeMaxFlow();
    }

    initEventListeners() {
        document.getElementById("add-node").addEventListener("click", () => {
            this.renderer.graph.addIntersection();
            this.renderer.renderNodes();
        });

        document.getElementById("switch-to-city").addEventListener("click", () => {
            this.renderer.graph = this.city;
            this.renderer.render();
            this.setActiveTab(document.getElementById("switch-to-city"));
        });

        document.getElementById("switch-to-optimized-small").addEventListener("click", () => {
            this.renderer.graph = this.optimizedSmall;
            this.renderer.render();
            this.setActiveTab(document.getElementById("switch-to-optimized-small"));
        });

        document.getElementById("switch-to-optimized-medium").addEventListener("click", () => {
            this.renderer.graph = this.optimizedMedium;
            this.renderer.render();
            this.setActiveTab(document.getElementById("switch-to-optimized-medium"));
        });

        document.getElementById("switch-to-problem").addEventListener("click", () => {
            this.renderer.graph = this.problemGraph;
            this.renderer.render();
            this.setActiveTab(document.getElementById("switch-to-problem"));
        });

        document.getElementById("switch-to-empty").addEventListener("click", () => {
            this.renderer.graph = this.empty;
            this.renderer.render();
            this.setActiveTab(document.getElementById("switch-to-empty"));
        });

        document.getElementById("switch-render-source").addEventListener("change", () => {
            this.renderer.switchRenderSource();
        });

        document.getElementById("switch-render-unused").addEventListener("change", () => {
            if (this.renderer.renderUnused) {
                this.computeMaxFlow();
            }
            this.renderer.switchRenderUnused();
        });

        document.getElementById("add-house").addEventListener("click", () => {
            this.renderer.graph.addHouse();
            this.renderer.render();
        });

        document.getElementById("switch-flow").addEventListener("change", () => {
            this.switchFlow(!this.isAnimatingFlow);
        });

        document.getElementById("switch-render-pipe-label").addEventListener("change", () => {
            this.renderer.renderPipeLabel = !this.renderer.renderPipeLabel;
            this.renderer.render();
        });

        document.getElementById("compute-flow").addEventListener("click", () => {
            this.computeMaxFlow();
        });

    }
}

new GraphApp();
