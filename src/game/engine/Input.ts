export interface InputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  jumpPressed: boolean;
  dash: boolean;
  dashPressed: boolean;
  pause: boolean;
  pausePressed: boolean;
}

export class InputManager {
  private keys: Set<string> = new Set();
  private justPressed: Set<string> = new Set();
  private state: InputState = {
    left: false,
    right: false,
    jump: false,
    jumpPressed: false,
    dash: false,
    dashPressed: false,
    pause: false,
    pausePressed: false,
  };

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (!this.keys.has(e.code)) {
      this.justPressed.add(e.code);
    }
    this.keys.add(e.code);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  update(): InputState {
    this.state = {
      left: this.keys.has('ArrowLeft') || this.keys.has('KeyA'),
      right: this.keys.has('ArrowRight') || this.keys.has('KeyD'),
      jump: this.keys.has('Space') || this.keys.has('ArrowUp') || this.keys.has('KeyW'),
      jumpPressed: this.justPressed.has('Space') || this.justPressed.has('ArrowUp') || this.justPressed.has('KeyW'),
      dash: this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.keys.has('KeyJ'),
      dashPressed: this.justPressed.has('ShiftLeft') || this.justPressed.has('ShiftRight') || this.justPressed.has('KeyJ'),
      pause: this.keys.has('Escape') || this.keys.has('KeyP'),
      pausePressed: this.justPressed.has('Escape') || this.justPressed.has('KeyP'),
    };
    this.justPressed.clear();
    return this.state;
  }

  getState(): InputState {
    return this.state;
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }
}
