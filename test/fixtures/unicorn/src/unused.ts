const LIMITS = { longest: 80, shortest: 10 };

export const isLong = (text: string): boolean => text.length > LIMITS.longest;
