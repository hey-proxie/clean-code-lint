import type { Comment } from "../../lib/ast.types.ts";
import type { CommentLine } from "../../lib/comment-text.types.ts";

export type Named = { type: string; name?: string; value?: unknown };

/** A doc comment being checked, its parts, and the words of the declaration it documents (`null` when it has no name to compare). */
export interface Documented {
  comment: Comment;
  parts: DocumentParts;
  words: string[] | null;
}

/** A declaration that names itself in `id`, which is `null` when it has no name. */
export interface MaybeIdentified {
  id: Named | null;
}

/** A member whose key may be computed. */
export interface MaybeComputed {
  computed?: boolean;
}

export interface DocumentParts {
  lines: CommentLine[];
  /** The text before the first tag. */
  description: string;
  hasTags: boolean;
  /** The lines of each `@param` tag whose description is empty or its name split into words, and the names. */
  redundantParams: { name: string; lines: number[] }[];
}
