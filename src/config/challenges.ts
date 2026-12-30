import type { Challenge } from "@/types";

/**
 * Problem statements.
 * Nothing here is published until released is true. Then rebuild and redeploy.
 * Import this file only from server components, so unreleased text never reaches the browser.
 */
export const challenges = {
  released: false as boolean,
  items: [] as Challenge[],
  /** One line per instruction. Shown only after release. */
  instructions: [] as string[],
  /* TODO(official): how and where to submit. Shown once filled in. */
  submission: [] as string[],
};
