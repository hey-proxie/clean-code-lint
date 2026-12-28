import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchOrder } from "./orders.ts";

const orderQuery = (id: string) => queryOptions({ queryKey: ["order", id], queryFn: () => fetchOrder(id) });

export function useOrder(id: string) {
  const { data } = useQuery(orderQuery(id));
  return data;
}
