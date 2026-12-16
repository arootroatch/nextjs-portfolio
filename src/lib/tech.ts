/*
 * Tags, shared by the home page and the blog. Tags are plain text chips: no
 * logos, so any new tag looks like every other one without sourcing art.
 */
export function slugifyTag(tag: string): string {
  return tag.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
