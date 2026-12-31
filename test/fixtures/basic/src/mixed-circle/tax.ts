import { priceOf } from "./price.js";

export const taxOf = (net: number): number => (net > 0 ? 0 : priceOf(net));
