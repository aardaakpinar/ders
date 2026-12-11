/** Docs pages: mobile menu, copy buttons, heading anchors, Mermaid diagrams. */

const docs = document.querySelector<HTMLElement>(".docs");

/** Center the current page in the sidebar so a deep link does not start at the top of a long list. */
function revealCurrent() {
	const sidebar = document.getElementById("docs-sidebar");
	const current = sidebar?.querySelector<HTMLElement>("[aria-current='page']");
	if (!sidebar || !current) return;
	let top = 0;
	for (let node: HTMLElement | null = current; node && node !== sidebar; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
	sidebar.scrollTop = top - sidebar.clientHeight / 2;
}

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

	// Mermaid is large, so it is only fetched on pages that have a diagram.
	const { default: mermaid } = await import("mermaid");
	mermaid.initialize({
		startOnLoad: false,
		theme: "base",
		securityLevel: "strict",
		fontFamily: '"Space Grotesk", sans-serif',
		themeVariables: {
			darkMode: true,
			background: "transparent",
			primaryColor: "#10211f",
			primaryTextColor: "#e9e7df",
			primaryBorderColor: "#23b5b5",
			secondaryColor: "#141918",
			tertiaryColor: "#0b0d0c",
			lineColor: "#8d9193",
			textColor: "#e9e7df",
			noteBkgColor: "#141918",
			noteTextColor: "#e9e7df",
			noteBorderColor: "#8d9193",
			edgeLabelBackground: "#0e1110",
		},
	});

	for (const [index, block] of blocks.entries()) {
		try {
			const { svg } = await mermaid.render(`diagram-${index}`, block.textContent ?? "");
			const box = document.createElement("div");
			box.className = "mermaid-diagram";
			box.innerHTML = svg;
			block.replaceWith(box);
		} catch {
			block.style.opacity = "1";
			block.title = docs?.dataset.diagramError ?? "";
			document.getElementById(`ddiagram-${index}`)?.remove();
		}
	}
}

revealCurrent();
initCodeBlocks();
initAnchors();
void initDiagrams();
