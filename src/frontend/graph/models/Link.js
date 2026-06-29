class Link {
    constructor(source, target, capacity) {
        this.source = source;
        this.target = target;
        this.capacity = capacity;
        this.flow = 0;
    }
}

export { Link }
