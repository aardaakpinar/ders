/** Search dialog: Ctrl/Cmd+K or "/" opens it, the index is fetched on first use. */

interface Rec {
	t: string;
	u: string;
	c: string;
	g: string;
	h: string[];
	x: string;
}
interface Doc extends Rec {
	ft: string;
	fh: string[];
	fx: string;
	fc: string;
}

/** Lower-case and drop diacritics so "baslangic" finds "Başlangıç". Keeps string length, so offsets still line up. */
const fold = (value: string) =>
	value
		.toLocaleLowerCase("tr")
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/ı/g, "i");

function initSearch() {
	const dialog = document.querySelector<HTMLDialogElement>("[data-docs-search]");
	const input = dialog?.querySelector<HTMLInputElement>("[data-docs-search-input]");
	const list = dialog?.querySelector<HTMLElement>("[data-docs-search-results]");
	const status = dialog?.querySelector<HTMLElement>("[data-docs-search-status]");
	if (!dialog || !input || !list || !status) return;

	let docs: Doc[] | undefined;
	let loading: Promise<void> | undefined;
	let results: HTMLAnchorElement[] = [];
	let active = -1;

	const load = () =>
		(loading ??= fetch(dialog.dataset.index ?? "")
			.then((response) => {
				if (!response.ok) throw new Error(String(response.status));
				return response.json() as Promise<Rec[]>;
			})
			.then((records) => {
				docs = records.map((record) => ({ ...record, ft: fold(record.t), fh: record.h.map(fold), fx: fold(record.x), fc: fold(`${record.c} ${record.g}`) }));
			})
			.catch(() => {
				loading = undefined;
				status.textContent = dialog.dataset.error ?? "";
			}));

	const setActive = (index: number) => {
		results[active]?.classList.remove("is-active");
		active = results.length === 0 ? -1 : (index + results.length) % results.length;
		const link = results[active];
		if (!link) return;
		link.classList.add("is-active");
		link.scrollIntoView({ block: "nearest" });
	};

	/** Text with the matched words wrapped in <mark>, built from DOM nodes so nothing is parsed as HTML. */
	const highlight = (parent: HTMLElement, text: string, tokens: string[]) => {
		const folded = fold(text);
		const ranges: [number, number][] = [];
		if (folded.length === text.length) {
			for (const token of tokens) {
				for (let at = folded.indexOf(token); at !== -1; at = folded.indexOf(token, at + token.length)) ranges.push([at, at + token.length]);
			}
		}
		ranges.sort((a, b) => a[0] - b[0]);
		let cursor = 0;
		for (const [start, end] of ranges) {
			if (start < cursor) continue;
			parent.append(text.slice(cursor, start));
			const mark = document.createElement("mark");
			mark.textContent = text.slice(start, end);
			parent.append(mark);
			cursor = end;
		}
		parent.append(text.slice(cursor));
	};

	const count = (haystack: string, token: string, cap: number) => {
		let found = 0;
		for (let at = haystack.indexOf(token); at !== -1 && found < cap; at = haystack.indexOf(token, at + token.length)) found += 1;
		return found;
	};

	const render = (query: string) => {
		list.replaceChildren();
		results = [];
		active = -1;
		const tokens = fold(query).split(/\s+/).filter(Boolean);
		if (!docs || tokens.length === 0) {
			status.textContent = docs ? (dialog.dataset.hint ?? "") : (dialog.dataset.loading ?? "");
			return;
		}

		const hits = [];
		for (const doc of docs) {
			let score = 0;
			let at = -1;
			let matched = true;
			for (const token of tokens) {
				const inTitle = doc.ft.includes(token);
				const heading = doc.fh.findIndex((h) => h.includes(token));
				const body = count(doc.fx, token, 5);
				if (!inTitle && heading === -1 && body === 0) {
					matched = false;
					break;
				}
				score += (inTitle ? 20 : 0) + (doc.ft.startsWith(token) ? 6 : 0) + (heading !== -1 ? 8 : 0) + body + (doc.fc.includes(token) ? 2 : 0);
				if (at === -1 && body > 0) at = doc.fx.indexOf(token);
			}
			if (matched) hits.push({ doc, score, at });
		}
		hits.sort((a, b) => b.score - a.score || a.doc.t.localeCompare(b.doc.t, "tr"));

		if (hits.length === 0) {
			status.textContent = (dialog.dataset.empty ?? "").replace("{q}", query.trim());
			return;
		}
		status.textContent = dialog.dataset.hint ?? "";

		for (const { doc, at } of hits.slice(0, 20)) {
			const item = document.createElement("li");
			item.setAttribute("role", "option");
			const link = document.createElement("a");
			link.className = "docs-result";
			link.href = doc.u;

			const path = document.createElement("span");
			path.className = "docs-result-path";
			path.textContent = [doc.c, doc.g].filter(Boolean).join(" / ");
			const title = document.createElement("span");
			title.className = "docs-result-title";
			highlight(title, doc.t, tokens);
			link.append(path, title);

			const headingMatch = doc.h.find((h) => tokens.some((token) => fold(h).includes(token)));
			let snippet = "";
			if (at !== -1) {
				const start = Math.max(0, at - 50);
				snippet = `${start > 0 ? "…" : ""}${doc.x.slice(start, at + 100).trim()}…`;
			} else if (headingMatch) {
				snippet = headingMatch;
			}
			if (snippet) {
				const text = document.createElement("span");
				text.className = "docs-result-snippet";
				highlight(text, snippet, tokens);
				link.append(text);
			}

			item.append(link);
			list.append(item);
			results.push(link);
		}
		setActive(0);
	};

	const open = () => {
		if (!dialog.open) dialog.showModal();
		input.focus();
		input.select();
		if (!docs) {
			status.textContent = dialog.dataset.loading ?? "";
			void load().then(() => render(input.value));
		}
	};

	document.querySelectorAll("[data-docs-search-open]").forEach((button) => button.addEventListener("click", open));
	dialog.querySelector("[data-docs-search-close]")?.addEventListener("click", () => dialog.close());
	dialog.addEventListener("click", (event) => {
		if (event.target === dialog) dialog.close();
	});
	input.addEventListener("input", () => render(input.value));
	input.addEventListener("keydown", (event) => {
		if (event.key === "ArrowDown") {
			event.preventDefault();
			setActive(active + 1);
		} else if (event.key === "ArrowUp") {
			event.preventDefault();
			setActive(active - 1);
		} else if (event.key === "Enter" && results[active]) {
			event.preventDefault();
			results[active].click();
		}
	});

	document.addEventListener("keydown", (event) => {
		const target = event.target as HTMLElement | null;
		const typing = target?.matches("input, textarea, select, [contenteditable]");
		if ((event.key === "k" || event.key === "K") && (event.ctrlKey || event.metaKey)) {
			event.preventDefault();
			open();
		} else if (event.key === "/" && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
			event.preventDefault();
			open();
		}
	});
}

initSearch();
