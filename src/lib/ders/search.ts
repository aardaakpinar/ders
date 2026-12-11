import { plain } from "./text";
import type { Course, DocPage, SearchRecord } from "./types";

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
