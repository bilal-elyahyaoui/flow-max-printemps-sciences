/**
 * Le stypes sont numériques parce que pas d'enum en JS
 * 0 : IN (Abstract source)
 * 1 : OUT (sink - station d'épuration)
 * 2 : MAISON
 * 3 : INTERSECTION
 */

class Node {
    constructor(id, type, x, y) {
        this.id = id;
        this.type = type;
        this.x = x;
        this.y = y;
    }
}

export { Node }
