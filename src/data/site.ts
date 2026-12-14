// Brand-level settings. Fill the nulls with real values from the client.
export const site = {
  name: "Caprice d'Oléa",
  /** No Instagram account (client decision, Dec. 2026). Keep null: no link is shown. */
  instagram: null as string | null,
  /** Hero video (Layer B). Put files in public/video/ and set paths; null = shader hero. */
  heroVideo: null as null | { mp4: string; webm: string; mp4Mobile?: string; poster: string },
};
