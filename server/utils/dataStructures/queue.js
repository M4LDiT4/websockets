class Queue {
  constructor() {
    this.items = [];
  }

  enqueue(item) {
    this.items.push(item);       // add to end
  }

  dequeue() {
    if (this.isEmpty()) return null;
    return this.items.shift();   // remove from front
  }

  isEmpty() {
    return this.items.length === 0;
  }

  size() {
    return this.items.length;
  }
}

module.exports = new Queue(); // singleton
