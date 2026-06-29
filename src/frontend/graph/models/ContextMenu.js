import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

class ContextMenu {

    constructor() {
        this.hideMenu = this.hideMenu.bind(this);
        this.closeMenu = this.closeMenu.bind(this);
    }

    showMenu(event, menuOptions) {
        event.preventDefault();

        const contextMenu = d3.select('body')
            .selectAll('.context-menu')
            .data([null]);

        const menu = contextMenu.enter()
            .append('ul')
            .attr('class', 'context-menu')
            .merge(contextMenu);

        menu.html('');
        this.buildMenuItems(menu, menuOptions);

        this.positionMenu(event, menu);

        document.addEventListener('click', this.hideMenu);
        window.addEventListener('resize', this.hideMenu);
    }

    buildMenuItems(selection, options) {
        const items = selection.selectAll('.context-menu-item')
            .data(options, d => d.label);

        const enterItems = items.enter()
            .append('li')
            .attr('class', 'context-menu-item')
            .classed('has-submenu', d => !!d.subMenu)
            .each((d, i, nodes) => {
                const item = d3.select(nodes[i]);

                if (d.type === 'input') {
                    item.html('');

                    // Valeur initiale
                    const initialValue = d.value ?? 0;

                    item.append('label')
                        .attr('class', 'context-menu-label')
                        .text(d.label);

                    const inputContainer = item.append('div')
                        .attr('class', 'input-container');

                    const inputField = inputContainer.append('input')
                        .attr('type', 'number')
                        .attr('min', d.min ?? 0)
                        .attr('max', d.max ?? 100)
                        .attr('value', initialValue);

                    inputField.on('input', function () {
                        let val = Math.max(d.min ?? 0, Math.min(d.max ?? 100, this.value));
                        this.value = val;
                        d.onChange?.(val);
                    });

                } else {
                    item.text(d.label);
                    if (!d.subMenu) {
                        item.on('click', (e) => {
                            e.stopPropagation();
                            d.action?.(d);
                            this.hideMenu(true);
                        });
                    }
                }
            });

        const submenuItems = enterItems.filter(d => d.subMenu);
        submenuItems.each((d, i, nodes) => {
            const parentItem = d3.select(nodes[i]);
            const subMenu = parentItem.append('ul')
                .attr('class', 'context-sub-menu');

            this.buildMenuItems(subMenu, d.subMenu);
        });

        items.exit().remove();

        submenuItems
            .on('mouseenter', function () {
                d3.select(this).select('.context-sub-menu')
                    .style('display', 'block');
            })
            .on('mouseleave', function () {
                d3.select(this).select('.context-sub-menu')
                    .style('display', 'none');
            });
    }

    closeMenu() {
        this.hideMenu(true);
    }

    hideMenu(e) {
        if (e === true || (e && !document.querySelector('.context-menu')?.contains(e.target))) {
            d3.selectAll('.context-menu').remove();
            document.removeEventListener('click', this.hideMenu);
            window.removeEventListener('resize', this.hideMenu);
        }
    }

    positionMenu(event, menu) {
        const { clientX: x, clientY: y } = event;
        const { innerWidth, innerHeight } = window;
        const { offsetWidth, offsetHeight } = menu.node();

        const scrollX = window.scrollX;
        const scrollY = window.scrollY;

        let adjustedX = x + scrollX;
        let adjustedY = y + scrollY;

        if (adjustedX + offsetWidth > innerWidth + scrollX) {
            adjustedX = x - offsetWidth + scrollX;
        }

        if (adjustedY + offsetHeight > innerHeight + scrollY) {
            adjustedY = y - offsetHeight + scrollY;
        }

        menu.style('position', 'absolute')
            .style('left', `${adjustedX}px`)
            .style('top', `${adjustedY}px`)
            .style('display', 'block');
    }
}

export {ContextMenu}
