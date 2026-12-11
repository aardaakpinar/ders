import fs from "node:fs";
import path from "node:path";
import { DERS_DIR } from "./config.mjs";
import { humanize, plain } from "./text";
import type { DocPage, NavGroup, NavItem } from "./types";

/** "assembly/README" -> "assembly", the repository's root README -> "". */
export const slugOf = (id: string) => id.replace(/(^|\/)README$/i, "");

/** Slug of a link target found in the lesson files, relative to `dir` ("assembly/orta" + "../ek/x.md"). */
export function resolveSlug(dir: string, href: string) {
	const target = path.posix.normalize(path.posix.join(dir, href.split("#")[0])).replace(/\.md$/i, "");
	return target.startsWith("..") ? undefined : slugOf(target);
}

const fallbackNavs = import.meta.glob<string>("/src/content/ders-nav/*.md", { query: "?raw", import: "default", eager: true });

/** The course's own SUMMARY.md wins; otherwise the copy kept in this site (src/content/ders-nav). */
export function readSummary(course: string) {
	const own = path.resolve(DERS_DIR, course, "SUMMARY.md");
	if (fs.existsSync(own)) return fs.readFileSync(own, "utf8");
	return fallbackNavs[`/src/content/ders-nav/${course}.md`];
}

/** GitBook / mdBook SUMMARY format: `## Group`, `* [Title](page.md)`, indented items are children, `***` closes a group. */
export function parseSummary(raw: string, course: string, pages: Map<string, DocPage>): NavGroup[] {
	const groups: NavGroup[] = [];
	let current: NavGroup = { items: [] };
	let lastTop: NavItem | undefined;
	const flush = () => {
		if (current.items.length > 0) groups.push(current);
	};

	for (const line of raw.split(/\r?\n/)) {
		const heading = line.match(/^##\s+(.+?)\s*$/);
		if (heading) {
			flush();
			current = { title: plain(heading[1]), items: [] };
			lastTop = undefined;
			continue;
		}
		if (/^\s*(\*{3,}|-{3,}|_{3,})\s*$/.test(line)) {
			flush();
			current = { items: [] };
			lastTop = undefined;
			continue;
		}
		const link = line.match(/^(\s*)[*+-]\s+\[([^\]]+)\]\(([^)\s]+)\)/);
		if (!link || /^[a-z][a-z0-9+.-]*:/i.test(link[3])) continue;

		const slug = resolveSlug(course, link[3]);
		const page = slug === undefined ? undefined : pages.get(slug);
		if (!page) {
			console.warn(`[ders] ${course}/SUMMARY.md links to a page that does not exist: ${link[3]}`);
			continue;
		}
		if (page.slug === course) continue;

		const item: NavItem = { title: plain(link[2]), slug: page.slug, url: page.url, children: [] };
		const indent = link[1].replace(/\t/g, "  ").length;
		if (indent >= 2 && lastTop) lastTop.children.push(item);
		else {
			current.items.push(item);
			lastTop = item;
		}
	}
	flush();
	return groups;
}

/** No SUMMARY at all: one group per folder, ordered by the links in the course README, then alphabetically. */
export function autoNav(course: string, rootBody: string, pages: DocPage[]): NavGroup[] {
	const linkOrder = [...rootBody.matchAll(/\]\(([^)\s]+\.md)(?:#[^)]*)?\)/g)].map((m) => resolveSlug(course, m[1])).filter(Boolean) as string[];
	const rank = (slug: string) => {
		const at = linkOrder.indexOf(slug);
		return at === -1 ? Number.MAX_SAFE_INTEGER : at;
	};
	const byTitle = (a: DocPage, b: DocPage) => a.slug.localeCompare(b.slug, "tr");
	const inFolder = (a: DocPage, b: DocPage) => {
		const intro = (page: DocPage) => (/\/nedir$/.test(page.slug) ? 0 : 1);
		return rank(a.slug) - rank(b.slug) || intro(a) - intro(b) || byTitle(a, b);
	};

	const folders = new Map<string, DocPage[]>();
	const loose: DocPage[] = [];
	for (const page of pages) {
		const parts = page.slug.split("/");
		if (parts.length < 3) loose.push(page);
		else folders.set(parts[1], [...(folders.get(parts[1]) ?? []), page]);
	}

	const toItem = (page: DocPage): NavItem => ({ title: page.title, slug: page.slug, url: page.url, children: [] });
	const groups = [...folders.entries()]
		.map(([folder, items]) => ({ folder, items: items.sort(inFolder) }))
		.sort((a, b) => rank(a.items[0].slug) - rank(b.items[0].slug) || a.folder.localeCompare(b.folder, "tr"))
		.map(({ folder, items }): NavGroup => ({ title: humanize(folder), items: items.map(toItem) }));
	if (loose.length > 0) groups.push({ items: loose.sort(inFolder).map(toItem) });
	return groups;
}

export const flatten = (items: NavItem[]): NavItem[] => items.flatMap((item) => [item, ...flatten(item.children)]);
