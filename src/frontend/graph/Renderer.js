import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import {ContextMenu} from "./models/ContextMenu.js"
import {Link} from "./models/Link.js";

const GRID_SIZE = 25;
const INNER_LINK_RATIO = 0.8;
const ARROW_SCALE_RATIO = 0.3;

class Renderer {
    constructor(graph) {
        const svg = d3.select("svg");
        this.setupGrid(svg);
        const g = svg.append("g");
        this.contextMenu = new ContextMenu();
        const handleZoom = (e) => {
            this.contextMenu.closeMenu();
            g.attr('transform', e.transform);
            this.updateGrid(svg, e)
        }
        const zoom = d3.zoom().on("zoom", handleZoom);
        svg.call(zoom).call(zoom.transform, d3.zoomIdentity.translate(150, 100).scale(0.5));
        this.mainGroup = g;
        this.graph = graph;
        this.renderSource = false;
        this.renderUnused = true;
        this.renderPipeLabel = true;
    }

    switchRenderSource() {
        this.renderSource = !this.renderSource;
        this.render();
    }

    switchRenderUnused() {
        this.renderUnused = !this.renderUnused;
        this.render();
    }

    // Grid part comes from this site : https://observablehq.com/@martin-pi/zoomable-pannable-svg-grid-patterns
    setupGrid(svg) {
        const gridSize = GRID_SIZE;
        const gridColor = '#ffffff';

        let pattern = svg.append('pattern')
            .attr('id', 'grid-pattern')
            .attr('patternUnits', 'userSpaceOnUse')
            .attr('x', 0)
            .attr('y', 0)
            .attr('width', gridSize)
            .attr('height', gridSize);
        pattern.append('line')
            .attr('stroke', gridColor)
            .attr('x1', 0)
            .attr('y1', 0)
            .attr('x2', gridSize * 16)
            .attr('y2', 0);
        pattern.append('line')
            .attr('stroke', gridColor)
            .attr('x1', 0)
            .attr('y1', 0)
            .attr('x2', 0)
            .attr('y2', gridSize * 16);

        svg.append('rect')
            .attr('fill', 'url(#grid-pattern)')
            .attr('width', '100%')
            .attr('height', '100%');
    }

    updateGrid(svg, zoomEvent) {
        const gridSize = GRID_SIZE;

        svg.select('#grid-pattern')
        .attr('x', zoomEvent.transform.x)
        .attr('y', zoomEvent.transform.y)
        .attr('width', gridSize * zoomEvent.transform.k)
        .attr('height', gridSize * zoomEvent.transform.k)
        .selectAll('line')
            .attr('opacity', Math.min(zoomEvent.transform.k, 1));
    }

    render() {
        this.clearSvg();
        this.renderLinks();
        this.renderNodes();
    }

    clearSvg() {
        this.mainGroup.selectAll("*").remove();
    }

    renderLinks() {
        this.mainGroup.selectAll(".link-group")
            .data(this.renderSource ? this.graph.getLinks(!this.renderUnused) : this.graph.getConcreteLinks(!this.renderUnused), d => `${d.source.id}-${d.target.id}`)
            .join(
                enter => {
                    const g = enter.append("g")
                        .on("contextmenu", (event, d) => this.handleLinkContextMenu(event, d))
                        .attr("class", "link-group");

                    g.append("line")
                        .attr("class", "link")
                        .attr("x1", d => d.source.x)
                        .attr("y1", d => d.source.y)
                        .attr("x2", d => d.target.x)
                        .attr("y2", d => d.target.y)
                        .attr("stroke-width", d => this.getLinkCoeff(d.capacity));

                    g.append("line")
                        .attr("class", "inner-link")
                        .attr("x1", d => d.source.x)
                        .attr("y1", d => d.source.y)
                        .attr("x2", d => d.target.x)
                        .attr("y2", d => d.target.y)
                        .attr("stroke-width", d => INNER_LINK_RATIO * this.getLinkCoeff(d.capacity));

                    if (this.renderPipeLabel) {
                        g.append("text")
                            .attr("class", "link-text")
                            .attr("transform", d => this.getLinkLabelTranslation(d))
                            .attr("font-size", d => INNER_LINK_RATIO * this.getLinkCoeff(d.capacity) + "px")
                            .attr("dy", ".1em")
                            .text(d => `${d.flow} / ${d.capacity}`);
                    }

                    for (let i = 0; i < 2; i++) {
                        g.append("path")
                            .attr("d", "M -1,-1 L 1,0 L -1,1 Z")
                            .attr("fill", "black")
                            .attr("transform", d => this.getArrowTranslation(d, i));
                    }

                },

                update => {
                    update.select(".link")
                        .attr("x1", d => d.source.x)
                        .attr("y1", d => d.source.y)
                        .attr("x2", d => d.target.x)
                        .attr("y2", d => d.target.y);

                    update.select(".inner-link")
                        .attr("x1", d => d.source.x)
                        .attr("y1", d => d.source.y)
                        .attr("x2", d => d.target.x)
                        .attr("y2", d => d.target.y);

                    if (this.renderPipeLabel) {
                        update.select("text")
                            .attr("transform", d => this.getLinkLabelTranslation(d))
                            .text(d => `${d.flow} / ${d.capacity}`);
                    }

                    update.selectAll("path")
                        .attr("transform", (d,i) => this.getArrowTranslation(d, i));
                },

                exit => exit.remove()
            );
    }

    getLinkCoeff(value) {
        return Math.max(5 * Math.log(value + 1), 10);
    }

    getArrowTranslation(d, index) {
        const xTranslate = d.target.x + (index + 1) * (d.source.x - d.target.x)/3;
        const yTranslate = d.target.y + (index + 1) * (d.source.y - d.target.y)/3;
        const angleRotate = Math.atan2(d.target.y - d.source.y, d.target.x - d.source.x) * (180 / Math.PI);

        return `translate(${xTranslate},${yTranslate}) rotate(${angleRotate}) scale(${ARROW_SCALE_RATIO * this.getLinkCoeff(d.capacity)})`
    }

    getLinkLabelTranslation(d) {
        const xTranslate = d.target.x + (d.source.x - d.target.x)/2;
        const yTranslate = d.target.y + (d.source.y - d.target.y)/2;
        let angleRotate = Math.atan2(d.target.y - d.source.y, d.target.x - d.source.x) * (180 / Math.PI);

        // Retourne le texte de 180° pour qu'il reste lisible quand l'arête va de droite à gauche
        if ((angleRotate > 90 && angleRotate <= 180) || (angleRotate < -90 && angleRotate > -180)) {
            angleRotate -= 180;
        }

        return `translate(${xTranslate},${yTranslate}) rotate(${angleRotate})`;
    }

    handleLinkContextMenu(event, d) {
        event.preventDefault();

        const menuOptions = []

        if (d.source !== this.graph.source) {
            menuOptions.push(
                {
                    label: `${d.source.id} ⇒ ${d.target.id}`,
                },
                {
                    label: `Flux: ${d.flow}`,
                },
                {
                    label: "Capacité",
                    type: "input",
                    min: 1,
                    max: 500,
                    value: d.capacity,
                    onChange: (val) => this.updateCapacity(d, val - d.capacity)
                },
                {
                    label: "Supprimer", action: () => {
                        this.graph.removeLink(d);
                        this.render();
                        this.contextMenu.closeMenu();
                    }
                })
        } else {
            menuOptions.push({
                label: 'Lien Abstrait à la source "IN"'
            })
        }

        this.contextMenu.showMenu(event, menuOptions);
    }

    updateCapacity(d, change) {
        this.graph.updateCapacity(d, change);
        this.render();
    }


    renderNodes() {
        this.mainGroup.selectAll(".node-group")
            .data(this.renderSource ? this.graph.getNodes(!this.renderUnused) : this.graph.getConcreteNodes(!this.renderUnused), d => d.id)
            .join(
                enter => {
                    let g = enter.append("g");
                    g.attr("class", "node-group")
                        .attr("transform", d => `translate(${d.x}, ${d.y})`)
                        .call(this.getDragBehavior())
                        .append("image")
                        .attr("class", "node")
                        .attr("xlink:href", d => this.getImagePath(d.type))
                        .attr("transform", `translate(-25, -25)`)
                        .attr("width", 50)
                        .attr("height", 50);
                    g.append("text")
                        .attr("class", "node-label")
                        .attr("dy", "0.15em")
                        .text(d => `${d.id}`);
                    g.on("contextmenu", (event, d) => this.handleNodeContextMenu(event, d))
                },
                update => update.attr("transform", d => `translate(${d.x}, ${d.y})`),

                exit => exit.remove()
            )
    }

    getImagePath(type) {
        switch (type) {
            case 0:
                return "./images/waterfall.png"
            case 1:
                return "./images/station.png"
            case 2:
                return "./images/house.png"
            case 3:
                return "./images/plate.png"
            default:
                throw new Error(`Type de nœud inconnu : ${type}`);
        }
    }

    handleNodeContextMenu(event, d) {

        event.preventDefault();

        const menuOptions = []

        if (d === this.graph.source) {
            menuOptions.push({label: 'Noeud Source "Abstrait"'})
        } else if (d === this.graph.sink) {
            menuOptions.push({label: "Noeud Puit : Une station d'épuration"})
        } else {
            menuOptions.push(
                {label: "Lier à", subMenu: this.getDestinationOptions(d)},
                {
                    label: "Supprimer", action: () => {
                        this.graph.removeNode(d);
                        this.render();
                        this.contextMenu.closeMenu();
                    }
                }
            )
        }

        this.contextMenu.showMenu(event, menuOptions);
    }

    getDestinationOptions(node) {
        const list = [];
        this.graph.getAvailableDestinationIds(node).forEach(id => {
            list.push({
                label: id, action: () => {
                    this.graph.addLink(new Link(node, this.graph.getNodeWithId(id), 15));
                    this.render();
                }
            })
        })

        if (list.length === 0) {
            list.push({label: "N/A"})
        }
        return list;

    }

    getDragBehavior() {
        return d3.drag()
            .on("start", (event, d) => this.dragStarted(event, d))
            .on("drag", (event, d) => this.dragged(event, d))
            .on("end", (event, d) => this.dragEnded(event, d));
    }

    dragStarted(event, d) {
        d3.selectAll(".node-group")
            .filter(node => node.id === d.id)
            .raise()
            .classed("dragging", true);
        this.contextMenu.closeMenu();
    }

    dragged(event, d) {
        d.x = event.x;
        d.y = event.y;
        this.renderLinks();
        this.renderNodes();
    }

    dragEnded(event, d) {
        d3.selectAll(".node-group")
            .filter(node => node.id === d.id)
            .classed("dragging", false);
    }

    animateLinkImage() {
        const linkGroups = this.mainGroup.selectAll(".link-group")
            .data(this.graph.links, d => `${d.source.id}-${d.target.id}`)
            .filter(d => d.flow > 0);

        const group = linkGroups
            .append("g")
            .attr("class", "link-group-items")
            .attr("transform", d => `translate(${d.source.x},${d.source.y})`);

        group.append("image")
            .attr("class", "link-image")
            .attr("xlink:href", "./images/splash.png")
            .attr("x", d => -this.getImageSize(d) / 2)
            .attr("y", d => -this.getImageSize(d) / 2)
            .attr("width", d => this.getImageSize(d))
            .attr("height", d => this.getImageSize(d));

        group.append("text")
            .attr("class", "link-text")
            .attr("x", 0)
            .attr("y", 0)
            .attr("dy", ".35em")
            .style("font-size", d => 1/5 * this.getLinkCoeff(d.flow) + "px")
            .style("fill", "black")
            .text(d => d.flow);

        group.transition()
            .duration(3000)
            .ease(d3.easeLinear)
            .attr("transform", d => `translate(${d.target.x},${d.target.y})`)
            .on("end", function () {
                d3.select(this).remove();
            });
    }


    getImageSize(d) {
        return INNER_LINK_RATIO * this.getLinkCoeff(d.flow)
    }

}

export {Renderer};