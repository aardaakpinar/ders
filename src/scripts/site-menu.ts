/** Right-side navigation drawer for narrow screens. */
const menu = document.querySelector<HTMLDialogElement>("[data-site-menu]");
const openButton = document.querySelector<HTMLButtonElement>("[data-site-menu-open]");
const closeButton = document.querySelector<HTMLButtonElement>("[data-site-menu-close]");

if (menu && openButton) {
	const setPageLocked = (locked: boolean) => {
		document.documentElement.classList.toggle("site-menu-open", locked);
	};

	const close = () => {
		if (menu.open) menu.close();
	};

	openButton.addEventListener("click", () => {
		if (menu.open) return;
		menu.showModal();
		setPageLocked(true);
		openButton.setAttribute("aria-expanded", "true");
		// The course tree can be long; bring the current lesson into view.
		const current = menu.querySelector<HTMLElement>(".site-menu-course [aria-current='page']");
		if (current) requestAnimationFrame(() => current.scrollIntoView({ block: "center" }));
	});

	menu.addEventListener("close", () => {
		setPageLocked(false);
		openButton.setAttribute("aria-expanded", "false");
	});

	closeButton?.addEventListener("click", close);
	menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", close));

	// Clicking the backdrop (the dialog itself, not the panel) closes the drawer.
	menu.addEventListener("click", (event) => {
		if (event.target === menu) close();
	});

	// The drawer only exists on narrow screens; drop it when the viewport grows.
	window.matchMedia("(min-width: 1001px)").addEventListener("change", (event) => {
		if (event.matches) close();
	});
}

export {};
