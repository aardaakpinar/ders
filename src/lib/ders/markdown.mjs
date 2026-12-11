// Markdown plugins for the lesson files in the lessons/ folder.
import path from "node:path";
import { DERS_BASE, DERS_BRANCH, DERS_DIR, DERS_REPO } from "./config.mjs";

/** Depth-first walk that also hands out the parent, so a plugin can replace or drop a node. */
function walk(node, visit, parent = null, index = 0) {
	visit(node, parent, index);
	if (Array.isArray(node.children)) {
		for (let i = 0; i < node.children.length; i++) walk(node.children[i], visit, node, i);
	}
}

const CALLOUTS = {
	Bilgi: "info",
	"Uyarı": "warning",
	Dikkat: "danger",
	"İpucu": "tip",
	Not: "note",
	Tehlike: "danger",
	"Başarı": "success",
};

/**
 * GitBook hints were exported as plain blockquotes whose first line is a bold label:
 *
 *   > **Bilgi**
 *   >
 *   > Text…
 *
 * Turn them back into callouts. Blockquotes that do not start that way stay quotes.
 */
export function remarkCallouts() {
	return (tree) => {
		walk(tree, (node) => {
			if (node.type !== "blockquote") return;
			const [first, ...rest] = node.children;
			if (first?.type !== "paragraph" || first.children.length !== 1) return;
			const strong = first.children[0];
			if (strong.type !== "strong" || strong.children.length !== 1 || strong.children[0].type !== "text") return;
			const label = strong.children[0].value.trim();
			const type = CALLOUTS[label];
			if (!type) return;

			node.data = { hName: "aside", hProperties: { className: ["callout", `callout-${type}`], "data-callout": type } };
			node.children = [
				{ type: "paragraph", data: { hProperties: { className: ["callout-title"] } }, children: [{ type: "text", value: label }] },
				...rest,
			];
		});
	};
}

const isExternal = (href) => /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith("//");

/** Project root, so a lesson file's path can be turned into its path inside the repository. */
const PROJECT_ROOT = process.cwd().replaceAll("\\", "/");

/** Path of the file being processed, relative to the lessons folder ("assembly/baslangic/x.md"), or null. */
function derSource(file) {
	const full = (file?.path ?? file?.history?.[0] ?? "").replaceAll("\\", "/");
	const prefix = `${PROJECT_ROOT}/${DERS_DIR}/`;
	if (!full.startsWith(prefix)) return null;
	return full.slice(prefix.length);
}

/**
 * Lesson files link to each other as `../orta/greedy-ve-lazy.md` (GitHub style).
 * Rewrite those to the published URLs, open other sites in a new tab and point
 * relative images at the repository, so the same files read well on GitHub and here.
 */
export function rehypeDersLinks() {
	return (tree, file) => {
		const source = derSource(file);
		if (source === null) return;
		const dir = path.posix.dirname(source);

		walk(tree, (node) => {
			if (node.type !== "element") return;
			const props = node.properties ?? {};

			if (node.tagName === "a" && typeof props.href === "string") {
				const href = props.href;
				if (href.startsWith("#")) return;
				if (isExternal(href)) {
					if (/^https?:/i.test(href)) {
						props.target = "_blank";
						props.rel = "noopener noreferrer";
					}
					return;
				}
				const [pathPart, ...hashParts] = href.split("#");
				if (!/\.md$/i.test(pathPart)) return;
				let target = path.posix.normalize(path.posix.join(dir, pathPart)).replace(/\.md$/i, "");
				if (target.startsWith("..")) return;
				target = target.replace(/(^|\/)README$/i, "");
				const hash = hashParts.length ? `#${hashParts.join("#")}` : "";
				props.href = `${DERS_BASE}/${target}${target ? "/" : ""}${hash}`.replace(/\/{2,}/g, "/");
			}

			if (node.tagName === "img" && typeof props.src === "string" && !isExternal(props.src) && !props.src.startsWith("/")) {
				const resolved = path.posix.normalize(path.posix.join(dir, props.src));
				if (!resolved.startsWith("..")) props.src = `https://raw.githubusercontent.com/${DERS_REPO}/${DERS_BRANCH}/${DERS_DIR}/${resolved}`;
			}
		});
	};
}
