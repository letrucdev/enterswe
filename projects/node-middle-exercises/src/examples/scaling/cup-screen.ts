export interface CupState {
  version: number;
  status: string;
}

// #region screen
export class CupScreen {
  private shown: CupState = { version: 0, status: 'no news yet' };

  receive(state: CupState): void {
    if (state.version > this.shown.version) {
      this.shown = state;
    }
  }

  get text(): string {
    return this.shown.status;
  }
}
// #endregion screen

if (import.meta.main) {
  // #region main
  const screen = new CupScreen();
  screen.receive({ version: 3, status: 'ready' });
  screen.receive({ version: 2, status: 'brewing' });
  console.log(screen.text);
  // #endregion main
}
