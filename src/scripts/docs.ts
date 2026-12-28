/** Docs pages: mobile menu, copy buttons, heading anchors, Mermaid diagrams. */

const docs = document.querySelector<HTMLElement>(".docs");

/** Mermaid blocks are left unhighlighted by astro.config.mjs and come out as <pre><code class="language-mermaid">. */
const isDiagram = (pre: Element) => pre.querySelector(":scope > code.language-mermaid") !== null;

function initCodeBlocks() {
	const label = docs?.dataset.copy ?? "Copy";
	const done = docs?.dataset.copied ?? "Copied";

	for (const pre of document.querySelectorAll<HTMLElement>(".prose pre")) {
		if (isDiagram(pre) || pre.parentElement?.classList.contains("code-block")) continue;
		const wrapper = document.createElement("div");
		wrapper.className = "code-block";
		pre.replaceWith(wrapper);

		const button = document.createElement("button");
		button.type = "button";
		button.className = "code-copy";
		button.textContent = label;
		let timer: number | undefined;
		button.addEventListener("click", async () => {
			try {
				await navigator.clipboard.writeText(pre.textContent ?? "");
			} catch {
				return;
			}
			button.textContent = done;
			button.classList.add("is-done");
			window.clearTimeout(timer);
			timer = window.setTimeout(() => {
				button.textContent = label;
				button.classList.remove("is-done");
			}, 1800);
		});
		wrapper.append(pre, button);
	}
}

function initAnchors() {
	const label = docs?.dataset.anchor ?? "Link";
	for (const heading of document.querySelectorAll<HTMLElement>(".prose :is(h2, h3, h4)[id]")) {
		const link = document.createElement("a");
		link.className = "heading-anchor";
		link.href = `#${heading.id}`;
		link.textContent = "#";
		link.setAttribute("aria-label", label);
		heading.append(link);
	}
}

async function initDiagrams() {
	const blocks = [...document.querySelectorAll<HTMLElement>(".prose pre")].filter(isDiagram);
	if (blocks.length === 0) return;

	// Measure text with the real webfont before Mermaid lays out nodes.
	await document.fonts.ready;

	// Mermaid is large, so it is only fetched on pages that have a diagram.
	const { default: mermaid } = await import("mermaid");
	mermaid.initialize({
		startOnLoad: false,
		theme: "base",
		look: "classic",
		securityLevel: "strict",
		htmlLabels: false,
		flowchart: { wrappingWidth: 220 },
		fontFamily: '"Space Grotesk", sans-serif',
		themeVariables: {
			darkMode: true,
			background: "transparent",
			primaryColor: "#10211f",
			primaryTextColor: "#e9e7df",
			primaryBorderColor: "#23b5b5",
			secondaryColor: "#141918",
			secondaryTextColor: "#e9e7df",
			tertiaryColor: "#141918",
			tertiaryTextColor: "#e9e7df",
			tertiaryBorderColor: "#23b5b5",
			clusterBkg: "#141918",
			clusterBorder: "#23b5b5",
			lineColor: "#8d9193",
			textColor: "#e9e7df",
			noteBkgColor: "#141918",
			noteTextColor: "#e9e7df",
			noteBorderColor: "#8d9193",
			edgeLabelBackground: "#101011",
		},
	});

	for (const [index, block] of blocks.entries()) {
		try {
			const { svg } = await mermaid.render(`diagram-${index}`, block.textContent ?? "");
			const box = document.createElement("div");
			box.className = "mermaid-diagram";
			box.innerHTML = svg;
			block.replaceWith(box);

			// Mermaid computes viewBox on a detached SVG, where Chromium's getBBox()
			// ignores group transforms and clips part of the diagram. Recompute it
			// once the SVG is laid out in the document.
			const element = box.querySelector<SVGSVGElement>("svg");
			if (element) {
				const bounds = element.getBBox();
				const pad = 8;
				const width = bounds.width + pad * 2;
				const height = bounds.height + pad * 2;
				element.setAttribute("viewBox", `${bounds.x - pad} ${bounds.y - pad} ${width} ${height}`);
				element.style.maxWidth = `${width}px`;
			}
		} catch {
			block.style.opacity = "1";
			block.title = docs?.dataset.diagramError ?? "";
			document.getElementById(`diagram-${index}`)?.remove();
		}
	}
}

initCodeBlocks();
initAnchors();
void initDiagrams();
