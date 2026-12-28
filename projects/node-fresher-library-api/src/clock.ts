/** Returns the current time. Tests pass their own, so they can move time. */
export type Clock = () => Date;

export const systemClock: Clock = () => new Date();
