import type { Winner } from "@/types";

/** Set published to true only after winners are official. */
export const results = {
  published: false as boolean,
  winners: [] as Winner[],
  note: "",
};
