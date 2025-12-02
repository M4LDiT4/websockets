class Queue {
  constructor(maxSize = 1000) {
    this.items = [];
    this.maxSize = maxSize;
  }

  enqueue(item) {
    if (this.items.length >= this.maxSize) {
      // Drop the oldest item
      this.items.shift();
    }
    this.items.push(item);
  }

  dequeue() {
    if (this.isEmpty()) return null;
    return this.items.shift();
  }

  isEmpty() {
    return this.items.length === 0;
  }

  size() {
    return this.items.length;
  }

  peek() {
    return this.items[0] || null;
  }
}

module.exports = new Queue();
