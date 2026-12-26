export const words = (body: string | null | undefined): string[] => (body ?? "").split(" ");
