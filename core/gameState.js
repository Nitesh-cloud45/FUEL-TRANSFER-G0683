export class GameState {
  constructor(states) {
    this.states = states;
    this.current = states.LOADING;
    this.listeners = new Set();
  }

  set(next) {
    if (!Object.values(this.states).includes(next)) {
      throw new Error(`Unknown game state: ${next}`);
    }
    if (this.current === next) return;
    const previous = this.current;
    this.current = next;
    for (const listener of this.listeners) listener(next, previous);
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}