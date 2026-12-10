// ==========================================================================
// BETSONLY - Event Emitter
// ==========================================================================

export class EventEmitter {
  constructor() {
    this.events = new Map();
    this.onceEvents = new Map();
  }
  
  on(event, listener) {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }
    this.events.get(event).add(listener);
    return this;
  }
  
  once(event, listener) {
    if (!this.onceEvents.has(event)) {
      this.onceEvents.set(event, new Set());
    }
    this.onceEvents.get(event).add(listener);
    return this;
  }
  
  off(event, listener) {
    if (this.events.has(event)) {
      this.events.get(event).delete(listener);
    }
    if (this.onceEvents.has(event)) {
      this.onceEvents.get(event).delete(listener);
    }
    return this;
  }
  
  emit(event, ...args) {
    if (this.events.has(event)) {
      this.events.get(event).forEach(listener => {
        try { listener(...args); } catch (e) { console.error(`Error in event listener for ${event}:`, e); }
      });
    }
    if (this.onceEvents.has(event)) {
      this.onceEvents.get(event).forEach(listener => {
        try { listener(...args); } catch (e) { console.error(`Error in once listener for ${event}:`, e); }
      });
      this.onceEvents.get(event).clear();
    }
    return this;
  }
  
  removeAllListeners(event) {
    if (event) {
      this.events.delete(event);
      this.onceEvents.delete(event);
    } else {
      this.events.clear();
      this.onceEvents.clear();
    }
    return this;
  }
  
  listenerCount(event) {
    return (this.events.get(event)?.size || 0) + (this.onceEvents.get(event)?.size || 0);
  }
}