import { get } from "@vercel/edge-config";

export const dynamic = "force-dynamic";
export async function GET() {
  if (!process.env.EDGE_CONFIG)
    return Response.json({ date: null, open: false }, { headers: { "Cache-Control": "no-store" } });
  try {
    const [date, open] = await Promise.all([get("countdown_date"), get("applications_open")]);
    const validDate = typeof date === "string" && Number.isFinite(Date.parse(date)) ? date : null;
    return Response.json(
      { date: validDate, open: open === true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ date: null, open: false }, { headers: { "Cache-Control": "no-store" } });
  }
}
