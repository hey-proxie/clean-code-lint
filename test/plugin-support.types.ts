/** Where a rule comes from, as its docs give it. */
export interface RegisteredSource {
  entry: string;
  title: string;
  section: string;
}

export interface RegisteredDocumentation {
  description: string;
  url: string;
  requiresTypeChecking: boolean;
  why?: string;
  source?: RegisteredSource;
}

export interface RegisteredMeta {
  fixable?: string;
  messages: Record<string, string>;
  docs: RegisteredDocumentation;
}

/** A rule of the plugin, as its tests read it. */
export interface RegisteredRule {
  meta: RegisteredMeta;
}
