import { getDocs, searchRecord } from "@/lib/ders";

/** One record per lesson page. Fetched by the search dialog the first time it opens. */
export async function GET() {
	const { courses } = await getDocs();
	const records = courses.flatMap((course) => course.pages.map((page) => searchRecord(course, page)));
	return new Response(JSON.stringify(records), { headers: { "Content-Type": "application/json; charset=utf-8" } });
}
