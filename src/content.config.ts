import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

/**
 * The lessons are plain Markdown files in `lessons/` (README.md is the landing page,
 * `assembly/`, `regex/`, `yazilim-mimarisi/` are courses). They are read in place,
 * so editing a lesson is enough — no sync step.
 */
const ders = defineCollection({
	loader: glob({
		pattern: ["**/*.md", "!**/SUMMARY.md"],
		base: "./lessons",
		// Keep the path as the id ("assembly/baslangic/merhaba-dunya", "assembly/README").
		generateId: ({ entry }) => entry.replace(/\.md$/i, ""),
	}),
	schema: z.object({
		title: z.string().optional(),
		description: z.string().optional(),
		/** Hidden from the site and the search index. */
		draft: z.boolean().default(false),
	}),
});

/** Site identity and SEO defaults. */
const site = defineCollection({
	loader: glob({ pattern: "site.json", base: "./src/content" }),
	schema: z.object({
		name: z.string(),
		lang: z.string(),
		description: z.string(),
		email: z.email(),
		favicon: z.string(),
		ogImage: z.string(),
		footer: z.object({
			copyright: z.string(),
			tagline: z.string(),
		}),
	}),
});

/** A two-part heading: `lead` is plain, `accent` is rendered as <em>. */
const heading = z.object({ lead: z.string(), accent: z.string() });

/** Every user-facing string that is not long-form content. */
const copy = defineCollection({
	loader: glob({ pattern: "copy.json", base: "./src/content" }),
	schema: z.object({
		/** The docs section links to the blog on the main site; only its name is needed here. */
		blog: z.object({
			title: z.string(),
		}),
		notFound: z.object({
			title: z.string(),
			heading,
			button: z.string(),
		}),
		/** UI strings of the docs section. The lessons themselves are Turkish, so is this UI. */
		docs: z.object({
			lang: z.string(),
			title: z.string(),
			description: z.string(),
			home: z.string(),
			navAria: z.string(),
			coursesAria: z.string(),
			menu: z.string(),
			closeMenu: z.string(),
			overview: z.string(),
			other: z.string(),
			pages: z.string(),
			tocHeading: z.string(),
			previous: z.string(),
			next: z.string(),
			pagerAria: z.string(),
			edit: z.string(),
			empty: z.string(),
			copy: z.string(),
			copied: z.string(),
			anchor: z.string(),
			diagramError: z.string(),
			searchOpen: z.string(),
			searchLabel: z.string(),
			searchPlaceholder: z.string(),
			searchHint: z.string(),
			searchLoading: z.string(),
			searchError: z.string(),
			searchEmpty: z.string(),
			searchClose: z.string(),
		}),
	}),
});

export const collections = { ders, site, copy };
