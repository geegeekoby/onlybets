import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EventEmitter } from '../src/utils/event-emitter.js';

describe('EventEmitter', () => {
  let emitter;

  beforeEach(() => {
    emitter = new EventEmitter();
  });

  describe('on/off', () => {
    it('registers and removes listeners', () => {
      const listener = vi.fn();
      emitter.on('test', listener);
      emitter.emit('test', 'data');
      expect(listener).toHaveBeenCalledWith('data');
      
      emitter.off('test', listener);
      emitter.emit('test', 'data2');
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('supports multiple listeners', () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();
      emitter.on('test', listener1);
      emitter.on('test', listener2);
      emitter.emit('test');
      expect(listener1).toHaveBeenCalled();
      expect(listener2).toHaveBeenCalled();
    });
  });

  describe('once', () => {
    it('calls listener only once', () => {
      const listener = vi.fn();
      emitter.once('test', listener);
      emitter.emit('test', 1);
      emitter.emit('test', 2);
      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener).toHaveBeenCalledWith(1);
    });
  });

  describe('emit', () => {
    it('passes multiple arguments', () => {
      const listener = vi.fn();
      emitter.on('test', listener);
      emitter.emit('test', 'a', 'b', 'c');
      expect(listener).toHaveBeenCalledWith('a', 'b', 'c');
    });

    it('handles errors in listeners', () => {
      const errorListener = vi.fn(() => { throw new Error('test error'); });
      const goodListener = vi.fn();
      emitter.on('test', errorListener);
      emitter.on('test', goodListener);
      emitter.emit('test');
      expect(goodListener).toHaveBeenCalled();
    });
  });

  describe('removeAllListeners', () => {
    it('removes all listeners for event', () => {
      const listener = vi.fn();
      emitter.on('test', listener);
      emitter.removeAllListeners('test');
      emitter.emit('test');
      expect(listener).not.toHaveBeenCalled();
    });

    it('removes all listeners for all events', () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();
      emitter.on('test1', listener1);
      emitter.on('test2', listener2);
      emitter.removeAllListeners();
      emitter.emit('test1');
      emitter.emit('test2');
      expect(listener1).not.toHaveBeenCalled();
      expect(listener2).not.toHaveBeenCalled();
    });
  });

  describe('listenerCount', () => {
    it('returns correct count', () => {
      const listener1 = vi.fn();
      const listener2 = vi.fn();
      expect(emitter.listenerCount('test')).toBe(0);
      emitter.on('test', listener1);
      expect(emitter.listenerCount('test')).toBe(1);
      emitter.on('test', listener2);
      expect(emitter.listenerCount('test')).toBe(2);
      emitter.off('test', listener1);
      expect(emitter.listenerCount('test')).toBe(1);
    });
  });
});