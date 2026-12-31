import { join } from "node:path";

export const settingsFile = (folder: string): string => join(folder, "settings.json");
