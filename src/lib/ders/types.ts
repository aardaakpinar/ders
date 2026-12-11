import type { CollectionEntry } from "astro:content";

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
