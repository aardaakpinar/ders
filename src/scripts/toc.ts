/** Highlights the "On this page" entry for the heading the reader is currently in. */

export function initToc() {
	const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-toc] a")];
	if (links.length === 0) return;

	const linksById = new Map<string, HTMLAnchorElement[]>();
	for (const link of links) {
		const id = decodeURIComponent(link.hash.slice(1));
		linksById.set(id, [...(linksById.get(id) ?? []), link]);
	}

	const headings = [...linksById.keys()].map((id) => document.getElementById(id)).filter((heading): heading is HTMLElement => Boolean(heading));

	const setCurrent = (id: string) => {
		for (const link of links) {
			if (decodeURIComponent(link.hash.slice(1)) === id) link.setAttribute("aria-current", "true");
			else link.removeAttribute("aria-current");
		}
	};

	// A heading counts as "current" once it crosses the upper part of the viewport.
	const observer = new IntersectionObserver(
		(entries) => {
			const entering = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
			if (entering) setCurrent(entering.target.id);
		},
		{ rootMargin: "-80px 0px -70% 0px" },
	);

	headings.forEach((heading) => observer.observe(heading));
}

initToc();
