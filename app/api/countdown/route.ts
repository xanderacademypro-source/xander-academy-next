import { isValid, parseISO } from "date-fns";
import { get } from "@vercel/global-config";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!process.env.GLOBAL_CONFIG)
    return Response.json({ date: null, open: false }, { headers: { "Cache-Control": "no-store" } });
  try {
    const [date, open] = await Promise.all([get("countdown_date"), get("applications_open")]);
    const parsedDate = typeof date === "string" ? parseISO(date) : null;
    const validDate = parsedDate && isValid(parsedDate) ? date : null;
    return Response.json(
      { date: validDate, open: open === true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error(
      "Global Config read failed:",
      error instanceof Error ? error.name : "Unknown error",
    );
    return Response.json({ date: null, open: false }, { headers: { "Cache-Control": "no-store" } });
  }
}
