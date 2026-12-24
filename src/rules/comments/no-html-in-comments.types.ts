/** The tags found to be formatting so far, and the opening tags still waiting for their closing tag, by tag name. */
export interface TagPairing {
  formatting: Set<RegExpExecArray>;
  open: Map<string, RegExpExecArray[]>;
}
