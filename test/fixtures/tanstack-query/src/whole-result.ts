import { useQuery } from "@tanstack/react-query";

import { orderQuery } from "./clean.ts";

export function useOrder(id: string) {
  const { data, ...others } = useQuery(orderQuery(id));
  return [data, others];
}
