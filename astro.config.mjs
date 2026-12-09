import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import { remarkCallouts, rehypeDersLinks } from "./src/lib/ders/markdown.mjs";

// `site` + `base` are used for canonical URLs and Open Graph tags (see components/BaseLayout.astro).
// This repository is published as a GitHub Pages project site at aardaakpinar.github.io/ders/.
// The lessons live in `lessons/` and are read in place.
export default defineConfig({
	site: "https://aardaakpinar.github.io",
	base: "/ders",
	output: "static",
	markdown: {
		// Mermaid blocks are drawn in the browser (scripts/docs.ts), so they must not be syntax-highlighted.
		syntaxHighlight: { type: "shiki", excludeLangs: ["mermaid"] },
		// The lessons write NASM assembly and PCRE patterns; Shiki ships "asm" and "regexp".
		shikiConfig: { langAlias: { nasm: "asm", pcre: "regexp" } },
		// remark/rehype plugins need the unified processor; Astro 7's default (Sätteri) does not run them.
		processor: unified({
			remarkPlugins: [remarkCallouts],
			rehypePlugins: [rehypeDersLinks],
		}),
	},
});
