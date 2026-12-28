# Catalog: the `tanstack-query` config

This catalog is the specification for the opt-in `tanstack-query` config, for a project that uses TanStack Query. It takes the rules of `@tanstack/eslint-plugin-query`, listed one by one, on every JavaScript and TypeScript file. No preset is used, and every rule is an `error` with its default options.

Oxlint loads the same plugin through `jsPlugins`, and names the rules `tanstack-query/<name>`.

## Entries

### QRY-01 · The cache knows what it holds

A query's key is the name of its data in the cache. A key that leaves out a value the query uses shows one order's data for another, and a client made in a component starts with an empty cache on every render.

| Rule | What it checks |
| --- | --- |
| [`@tanstack/query/exhaustive-deps`](https://tanstack.com/query/latest/docs/eslint/exhaustive-deps) | Exhaustive deps rule for useQuery. |
| [`@tanstack/query/stable-query-client`](https://tanstack.com/query/latest/docs/eslint/stable-query-client) | Makes sure that QueryClient is stable. |
| [`@tanstack/query/prefer-query-options`](https://tanstack.com/query/latest/docs/eslint/prefer-query-options) | Prefer using queryOptions() to co-locate queryKey and queryFn. |

### QRY-02 · A component renders only when its data changes

TanStack Query watches the fields a component reads. Reading all of them, or passing the whole result on, renders it for changes it does not show.

| Rule | What it checks |
| --- | --- |
| [`@tanstack/query/no-rest-destructuring`](https://tanstack.com/query/latest/docs/eslint/no-rest-destructuring) | Disallows rest destructuring in queries. |
| [`@tanstack/query/no-unstable-deps`](https://tanstack.com/query/latest/docs/eslint/no-unstable-deps) | Disallow putting the result of query hooks directly in a React hook dependency array. |
| [`@tanstack/query/no-unfiltered-cache-subscribe`](https://tanstack.com/query/latest/docs/eslint/no-unfiltered-cache-subscribe) | Disallow unfiltered QueryCache.subscribe() and MutationCache.subscribe() callbacks. |

### QRY-03 · TypeScript can work out the types

TypeScript reads these options from top to bottom, so in another order a type becomes `unknown`.

| Rule | What it checks |
| --- | --- |
| [`@tanstack/query/infinite-query-property-order`](https://tanstack.com/query/latest/docs/eslint/infinite-query-property-order) | Ensure correct order of inference sensitive properties for infinite queries. |
| [`@tanstack/query/mutation-property-order`](https://tanstack.com/query/latest/docs/eslint/mutation-property-order) | Ensure correct order of inference-sensitive properties in useMutation(). |

## Left out

| Rule | Why |
| --- | --- |
| `@tanstack/query/no-void-query-fn` | It needs type information, and TanStack Query reports the same mistake when the code runs. |
