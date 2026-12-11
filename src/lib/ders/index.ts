import { getCollection } from "astro:content";
import { getCopy } from "@/lib/content";
import { DERS_BASE, DERS_BRANCH, DERS_DIR, DERS_REPO } from "./config.mjs";
import { autoNav, flatten, parseSummary, readSummary, resolveSlug, slugOf } from "./nav";
import { excerpt, firstHeading, humanize, plain, withoutFences } from "./text";
import type { Course, DocPage, Docs } from "./types";

export type { Course, DersEntry, DocPage, Docs, NavGroup, NavItem, SearchRecord } from "./types";
export { excerpt } from "./text";
export { searchRecord } from "./search";

export const dersUrl = (slug: string) => (slug ? `${DERS_BASE}/${slug}/` : `${DERS_BASE}/`);
export const editUrl = (page: DocPage) => `https://github.com/${DERS_REPO}/edit/${DERS_BRANCH}/${page.source}`;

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
