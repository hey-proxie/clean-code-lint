import { taxOf } from "./tax.ts";

export const priceOf = (net) => net + taxOf(net);
