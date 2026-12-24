/** One name on the path of a linted file: its own, or that of a directory it is in. */
export interface PathName {
  name: string;
  messageId: "directory" | "file";
}
