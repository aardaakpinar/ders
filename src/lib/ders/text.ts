/** Replace fenced code blocks, which would otherwise look like headings ("# comment"). */
export const withoutFences = (body: string) => body.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, "");

/** Inline Markdown to plain text. */
export const plain = (value: string) =>
	value
		.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
		.replace(/<[^>]+>/g, "")
		.replace(/[`*_]+/g, "")
		.replace(/\s+/g, " ")
		.trim();

export const firstHeading = (body: string) => {
	const match = withoutFences(body).match(/^#\s+(.+?)\s*#*\s*$/m);
	return match ? plain(match[1]) : undefined;
};

export const humanize = (value: string) => {
	const text = value.replace(/-/g, " ");
	return text.charAt(0).toLocaleUpperCase("tr") + text.slice(1);
};

/** Short description for <meta>: the first real paragraph of a page. */
export function excerpt(body = "", max = 160) {
	const blocks = withoutFences(body)
		.replace(/<[^>]+>/g, "")
		.split(/\n{2,}/)
		.map((block) => block.trim())
		.filter((block) => block && !/^(#|\||>|[*+-]\s|\d+\.\s|\*{3}|---)/.test(block));
	const text = plain(blocks.find((block) => plain(block).length >= 40) ?? blocks[0] ?? "");
	return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
