import { queryOptions } from "@tanstack/react-query";

import { fetchOrder } from "./orders.ts";

export const orderQuery = (id: string) => queryOptions({ queryKey: ["order"], queryFn: () => fetchOrder(id) });
