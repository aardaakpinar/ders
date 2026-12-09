import fs from "node:fs";
import path from "node:path";
import { getCollection, type CollectionEntry } from "astro:content";
import { getCopy } from "@/lib/content";
import { DERS_BASE, DERS_BRANCH, DERS_DIR, DERS_REPO } from "./ders/config.mjs";

export type DersEntry = CollectionEntry<"ders">;

export interface DocPage {
	/** "assembly/baslangic/merhaba-dunya"; a course's own page is just "assembly". */
	slug: string;
	url: string;
	title: string;
	course: string;
	/** Path of the Markdown file inside the ders repository. */
	source: string;
	entry: DersEntry;
}

export interface NavItem {
	title: string;
	slug: string;
	url: string;
	children: NavItem[];
}

export interface NavGroup {
	title?: string;
	items: NavItem[];
}

export interface Course {
	slug: string;
	/** Short name from the table on the landing page ("Assembly"). */
	name: string;
	/** Heading of the course page ("Türkçe x64 Assembly Dersi (Linux / NASM)"). */
	title: string;
	description: string;
	url: string;
	root: DocPage;
	groups: NavGroup[];
	/** Every page in reading order, the course page first. */
	pages: DocPage[];
	/** Section a page sits in, for breadcrumbs. */
	groupOf: Map<string, string | undefined>;
}

export interface Docs {
	title: string;
	intro: string;
	courses: Course[];
}

export const dersUrl = (slug: string) => (slug ? `${DERS_BASE}/${slug}/` : `${DERS_BASE}/`);
export const sourceUrl = (page: DocPage) => `https://github.com/${DERS_REPO}/blob/${DERS_BRANCH}/${page.source}`;
export const editUrl = (page: DocPage) => `https://github.com/${DERS_REPO}/edit/${DERS_BRANCH}/${page.source}`;

/** "assembly/README" -> "assembly", the repository's root README -> "". */
const slugOf = (id: string) => id.replace(/(^|\/)README$/i, "");

/** Replace fenced code blocks, which would otherwise look like headings ("# comment"). */
const withoutFences = (body: string) => body.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, "");

/** Inline Markdown to plain text. */
export const plain = (value: string) =>
	value
		.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
		.replace(/<[^>]+>/g, "")
		.replace(/[`*_]+/g, "")
		.replace(/\s+/g, " ")
		.trim();

const firstHeading = (body: string) => {
	const match = withoutFences(body).match(/^#\s+(.+?)\s*#*\s*$/m);
	return match ? plain(match[1]) : undefined;
};

const humanize = (value: string) => {
	const text = value.replace(/-/g, " ");
	return text.charAt(0).toLocaleUpperCase("tr") + text.slice(1);
};

/** Short description for <meta>: the first real paragraph of a page. */
export function excerpt(body = "", max = 160) {
	const blocks = withoutFences(body)
		.replace(/<[^>]+>/g, "")
		.split(/\n{2,}/)
		.map((block) => block.trim())
		.filter((block) => block && !/^(#|\||>|[*+-]\s|\d+\.\s|\*{3}|---)/.test(block));
	const text = plain(blocks.find((block) => plain(block).length >= 40) ?? blocks[0] ?? "");
	return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** Slug of a link target found in the lesson files, relative to `dir` ("assembly/orta" + "../ek/x.md"). */
function resolveSlug(dir: string, href: string) {
	const target = path.posix.normalize(path.posix.join(dir, href.split("#")[0])).replace(/\.md$/i, "");
	return target.startsWith("..") ? undefined : slugOf(target);
}

const fallbackNavs = import.meta.glob<string>("/src/content/ders-nav/*.md", { query: "?raw", import: "default", eager: true });

/** The course's own SUMMARY.md wins; otherwise the copy kept in this site (src/content/ders-nav). */
function readSummary(course: string) {
	const own = path.resolve(DERS_DIR, course, "SUMMARY.md");
	if (fs.existsSync(own)) return fs.readFileSync(own, "utf8");
	return fallbackNavs[`/src/content/ders-nav/${course}.md`];
}

/** GitBook / mdBook SUMMARY format: `## Group`, `* [Title](page.md)`, indented items are children, `***` closes a group. */
function parseSummary(raw: string, course: string, pages: Map<string, DocPage>): NavGroup[] {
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
function autoNav(course: Course["slug"], rootBody: string, pages: DocPage[]): NavGroup[] {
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

const flatten = (items: NavItem[]): NavItem[] => items.flatMap((item) => [item, ...flatten(item.children)]);

/** Courses, their navigation and the landing page text, built from the `ders` collection. */
async function load(): Promise<Docs> {
	const [copy, entries] = await Promise.all([getCopy(), getCollection("ders", ({ data }) => !(import.meta.env.PROD && data.draft))]);

	const all = new Map<string, DocPage>();
	for (const entry of entries) {
		const slug = slugOf(entry.id);
		const course = slug.split("/")[0];
		all.set(slug, {
			slug,
			url: dersUrl(slug),
			title: entry.data.title ?? firstHeading(entry.body ?? "") ?? humanize(slug.split("/").pop() || course),
			course,
			source: `${DERS_DIR}/${entry.id}.md`,
			entry,
		});
	}

	// Landing page: heading, first paragraph and the course table of the repository README.
	const landing = all.get("");
	const landingBody = landing?.entry.body ?? "";
	const meta = new Map<string, { name: string; description: string }>();
	for (const row of landingBody.matchAll(/^\|\s*\[([^\]]+)\]\(([^)\s]+)\)\s*\|\s*(.*?)\s*\|\s*$/gm)) {
		const slug = resolveSlug("", row[2]);
		if (slug !== undefined) meta.set(slug, { name: plain(row[1]), description: plain(row[3]) });
	}
	const intro = withoutFences(landingBody)
		.split(/\n{2,}/)
		.map((block) => block.trim())
		.find((block) => block && !/^(#|\||>|\*{3}|---)/.test(block));

	const slugs = [...all.keys()].filter((slug) => slug !== "" && !slug.includes("/"));
	const ordered = [...meta.keys()].filter((slug) => slugs.includes(slug));
	const courseSlugs = [...ordered, ...slugs.filter((slug) => !ordered.includes(slug)).sort()];

	const courses = courseSlugs.map((slug): Course => {
		const root = all.get(slug)!;
		const own = new Map([...all].filter(([key]) => key === slug || key.startsWith(`${slug}/`)));
		const summary = readSummary(slug);
		let groups = summary ? parseSummary(summary, slug, own) : autoNav(slug, root.entry.body ?? "", [...own.values()].filter((page) => page !== root));

		// Pages the navigation does not mention still get published; list them at the end.
		const listed = new Set(groups.flatMap((group) => flatten(group.items).map((item) => item.slug)));
		const unlisted = [...own.values()].filter((page) => page !== root && !listed.has(page.slug)).sort((a, b) => a.slug.localeCompare(b.slug, "tr"));
		if (unlisted.length > 0) {
			groups = [...groups, { title: copy.docs.other, items: unlisted.map((page) => ({ title: page.title, slug: page.slug, url: page.url, children: [] })) }];
		}

		const pages = [root, ...groups.flatMap((group) => flatten(group.items).map((item) => own.get(item.slug)!))];
		const groupOf = new Map<string, string | undefined>();
		for (const group of groups) for (const item of flatten(group.items)) groupOf.set(item.slug, group.title);

		return {
			slug,
			name: meta.get(slug)?.name ?? root.title,
			title: root.title,
			description: meta.get(slug)?.description ?? excerpt(root.entry.body),
			url: root.url,
			root,
			groups,
			pages,
			groupOf,
		};
	});

	return {
		title: landing ? (firstHeading(landingBody) ?? copy.docs.title) : copy.docs.title,
		intro: intro ? plain(intro) : copy.docs.description,
		courses,
	};
}

let cache: Promise<Docs> | undefined;
/** Parsed once per build, shared by every docs page. */
export const getDocs = () => (cache ??= load());

export function neighbors(course: Course, slug: string) {
	const at = course.pages.findIndex((page) => page.slug === slug);
	return { previous: course.pages[at - 1], next: course.pages[at + 1] };
}

export interface SearchRecord {
	/** title */
	t: string;
	/** url */
	u: string;
	/** course name */
	c: string;
	/** section */
	g: string;
	/** headings */
	h: string[];
	/** plain text */
	x: string;
}

/** Like `plain`, but leaves `_`, `*` and `<…>` alone: they are code (`_start`, `<stdio.h>`) and people search for them. */
const searchPlain = (value: string) =>
	value
		.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
		.replace(/<\/?(details|summary|br|div|span|p|a|img|table|thead|tbody|tr|td|th|b|i|u|em|strong|kbd|sup|sub)\b[^>]*>/gi, " ")
		.replace(/`|\*\*/g, "")
		.replace(/\s+/g, " ")
		.trim();

/** Headings and plain text of a page, for the client-side search. Code stays searchable; Markdown syntax does not. */
export function searchRecord(course: Course, page: DocPage): SearchRecord {
	const headings: string[] = [];
	let inFence = false;
	const lines: string[] = [];
	for (const line of (page.entry.body ?? "").split(/\r?\n/)) {
		if (/^\s*(```|~~~)/.test(line)) {
			inFence = !inFence;
			continue;
		}
		const heading = !inFence && line.match(/^#{2,4}\s+(.+?)\s*#*\s*$/);
		if (heading) headings.push(plain(heading[1]));
		if (/^\s*\|?[\s:|-]+\|?\s*$/.test(line)) continue;
		lines.push(line.replace(/^\s*(#{1,6}|>+|[*+-]|\d+\.)\s+/, "").replace(/\|/g, " "));
	}
	return {
		t: page.title,
		u: page.url,
		c: course.name,
		g: course.groupOf.get(page.slug) ?? "",
		h: headings,
		x: searchPlain(lines.join(" ")),
	};
}
