import { getEntry } from "astro:content";

/** Site identity and SEO defaults (content/site.json). */
export async function getSite() {
	const entry = await getEntry("site", "site");
	if (!entry) throw new Error('Missing content entry: site "site" (src/content/site.json)');
	return entry.data;
}

/** Every user-facing UI string (content/copy.json). */
export async function getCopy() {
	const entry = await getEntry("copy", "copy");
	if (!entry) throw new Error('Missing content entry: copy "copy" (src/content/copy.json)');
	return entry.data;
}

/** Fill a `{key}` template from content/copy.json: fill("{n} sayfa", { n: 4 }). */
export const fill = (template: string, values: Record<string, string | number>) =>
	template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
