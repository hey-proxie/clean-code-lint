export type Options = [{ ignore?: string[]; severalExports?: boolean }];

/** An export declared in the module. A type is one only the compiler sees. */
export interface OwnExport {
  name: string;
  isType: boolean;
}
