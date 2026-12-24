/** The checks a test makes in a state it sets up. */
export type Check = () => void;

export type Options = [{ max?: number; ignore?: string[] }];
